import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEscaletaDto } from './dto/create-escaleta.dto';
import { UpdateEscaletaDto } from './dto/update-escaleta.dto';
import { CambiarEstadoDto } from './dto/cambiar-estado.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class EscaletasService {
  constructor(private prisma: PrismaService) {}

  // --------------------------------------------------------------------------
  // 🟦 1. CREAR ESCALETA
  // --------------------------------------------------------------------------
  async create(dto: CreateEscaletaDto, user: any) {
    const plantilla = dto.id_plantilla
      ? await this.prisma.plantilla.findUnique({
          where: { id_plantilla: dto.id_plantilla },
        })
      : null;

    return this.prisma.$transaction(async (tx) => {
      const escaleta = await tx.escaleta.create({
        data: {
          nombre: dto.nombre,
          fecha_emision: new Date(dto.fecha_emision),
          hora_inicio: new Date(dto.hora_inicio),
          hora_fin: new Date(dto.hora_fin),
          version: 1,
          duracion_total: 0,
          estado: 'Borrador',
          id_programa: dto.id_programa,
          id_plantilla: dto.id_plantilla ?? null,
          creada_por: user.id_usuario,
        },
      });

      if (plantilla?.estructura && Array.isArray(plantilla.estructura)) {
        let orden = 1;

        for (const item of plantilla.estructura as any[]) {
          await tx.segmento.create({
            data: {
              id_escaleta: escaleta.id_escaleta,
              orden: orden++,
              titulo: item?.seccion ?? 'Sección',
              tipo_contenido: item?.tipo_contenido ?? 'Contenido',
              duracion: item?.duracion ?? 0,
            },
          });
        }
      }

      return escaleta;
    });
  }

  // --------------------------------------------------------------------------
  // 🟦 2. GUARDAR VERSIÓN (SNAPSHOT)
  // --------------------------------------------------------------------------
  async guardarVersion(id_escaleta: number, userId: number) {
    const escaleta = await this.prisma.escaleta.findUnique({
      where: { id_escaleta },
      include: { segmentos: true, programa: true, plantilla: true },
    });

    if (!escaleta) throw new NotFoundException('Escaleta no encontrada');

    const maxVersion = await this.prisma.escaletaVersion.findFirst({
      where: { id_escaleta },
      orderBy: { version: 'desc' },
    });

    const nextVersion = (maxVersion?.version ?? 0) + 1;

    await this.prisma.escaletaVersion.create({
      data: {
        id_escaleta,
        version: nextVersion,
        creado_por: userId,
        snapshot: escaleta as any,
      },
    });

    return nextVersion;
  }

  // --------------------------------------------------------------------------
  // 🟦 3. LISTAR ESCALETAS POR ROL
  // --------------------------------------------------------------------------
  async findAll(user: any) {
    const roles = user.roles || [];

    if (roles.includes('Administrador')) {
      return this.prisma.escaleta.findMany({
        include: { programa: true, plantilla: true },
        orderBy: { fecha_emision: 'desc' },
      });
    }

    if (roles.includes('Productor')) {
      const programas = await this.prisma.usuarioPrograma.findMany({
        where: { id_usuario: user.id_usuario },
      });

      const ids = programas.map((p) => p.id_programa);

      return this.prisma.escaleta.findMany({
        where: { id_programa: { in: ids } },
        include: { programa: true, plantilla: true },
        orderBy: { fecha_emision: 'desc' },
      });
    }

    if (roles.includes('Presentador')) {
      const programas = await this.prisma.presentadorPrograma.findMany({
        where: { id_presentador: user.id_usuario },
      });

      const ids = programas.map((p) => p.id_programa);

      return this.prisma.escaleta.findMany({
        where: { id_programa: { in: ids } },
        include: { programa: true },
        orderBy: { fecha_emision: 'desc' },
      });
    }

    throw new ForbiddenException('No tienes permiso para ver escaletas');
  }

  // --------------------------------------------------------------------------
  // 🟦 4. OBTENER UNA ESCALETA
  // --------------------------------------------------------------------------
  async findOne(id: number, user: any) {
    const escaleta = await this.prisma.escaleta.findUnique({
      where: { id_escaleta: id },
      include: { programa: true, segmentos: true },
    });

    if (!escaleta) throw new NotFoundException('Escaleta no encontrada');

    const roles = user.roles || [];

    if (roles.includes('Administrador')) return escaleta;

    if (roles.includes('Productor')) {
      const programas = await this.prisma.usuarioPrograma.findMany({
        where: { id_usuario: user.id_usuario },
      });

      const ids = programas.map((p) => p.id_programa);

      if (!ids.includes(escaleta.id_programa))
        throw new ForbiddenException('No puedes acceder a esta escaleta');

      return escaleta;
    }

    if (roles.includes('Presentador')) {
      const programas = await this.prisma.presentadorPrograma.findMany({
        where: { id_presentador: user.id_usuario },
      });

      const ids = programas.map((p) => p.id_programa);

      if (!ids.includes(escaleta.id_programa))
        throw new ForbiddenException('No puedes acceder a esta escaleta');

      return escaleta;
    }

    throw new ForbiddenException('Acceso denegado');
  }

  // --------------------------------------------------------------------------
  // 🟦 5. ACTUALIZAR ESCALETA (GUARDA VERSIÓN)
  // --------------------------------------------------------------------------
  async update(id: number, dto: UpdateEscaletaDto, user: any) {
    const escaleta = await this.findOne(id, user);

    if (escaleta.estado === 'Aceptada')
      throw new ForbiddenException('No se puede editar una escaleta aceptada');

    // GUARDAR VERSIÓN ANTES DE EDITAR
    await this.guardarVersion(id, user.id_usuario);

    const updated = await this.prisma.escaleta.update({
      where: { id_escaleta: id },
      data: {
        nombre: dto.nombre ?? escaleta.nombre,
        fecha_emision: dto.fecha_emision
          ? new Date(dto.fecha_emision)
          : escaleta.fecha_emision,
        hora_inicio: dto.hora_inicio
          ? new Date(dto.hora_inicio)
          : escaleta.hora_inicio,
        hora_fin: dto.hora_fin ? new Date(dto.hora_fin) : escaleta.hora_fin,
        version: escaleta.version + 1,
      },
    });

    return updated;
  }

  // --------------------------------------------------------------------------
  // 🟦 6. CAMBIAR ESTADO
  // --------------------------------------------------------------------------
  async cambiarEstado(id: number, dto: CambiarEstadoDto, user: any) {
    const escaleta = await this.findOne(id, user);

    if (dto.estado === 'Aceptada' && escaleta.estado !== 'Revisión') {
      throw new BadRequestException(
        'Solo puede aceptarse si está en revisión',
      );
    }

    const updated = await this.prisma.escaleta.update({
      where: { id_escaleta: id },
      data: { estado: dto.estado },
    });

    await this.prisma.historial.create({
      data: {
        modulo: 'Escaletas',
        entidad_afectada: 'escaleta',
        accion: 'cambiar_estado',
        detalle: { anterior: escaleta.estado, nuevo: dto.estado },
        id_usuario: user.id_usuario,
        id_escaleta: id,
      },
    });

    return updated;
  }

  // --------------------------------------------------------------------------
  // 🟦 7. RE-CALCULAR DURACIÓN
  // --------------------------------------------------------------------------
  async recalcularDuracion(id_escaleta: number) {
    const segmentos = await this.prisma.segmento.findMany({
      where: { id_escaleta },
    });

    const total = segmentos.reduce(
      (acc, seg) => acc + (seg.duracion ?? 0),
      0,
    );

    return this.prisma.escaleta.update({
      where: { id_escaleta },
      data: { duracion_total: total },
    });
  }

  // --------------------------------------------------------------------------
  // 🟦 8. VERSIONAMIENTO – LISTAR VERSIONES
  // --------------------------------------------------------------------------
  async listarVersiones(id_escaleta: number) {
    return this.prisma.escaletaVersion.findMany({
      where: { id_escaleta },
      orderBy: { version: 'desc' },
    });
  }

  // --------------------------------------------------------------------------
  // 🟦 9. VERSIONAMIENTO – OBTENER UNA VERSIÓN
  // --------------------------------------------------------------------------
  async obtenerVersion(id_escaleta: number, version: number) {
    const v = await this.prisma.escaletaVersion.findFirst({
      where: { id_escaleta, version },
    });

    if (!v) throw new NotFoundException('Versión no encontrada');

    return v;
  }

  async compararVersiones(id_escaleta: number, v1: number, v2: number) {
    const [ver1, ver2] = await this.prisma.$transaction([
      this.prisma.escaletaVersion.findFirst({
        where: { id_escaleta, version: v1 },
      }),
      this.prisma.escaletaVersion.findFirst({
        where: { id_escaleta, version: v2 },
      }),
    ]);

    if (!ver1 || !ver2) {
      throw new NotFoundException('Alguna de las versiones no existe');
    }

    const s1 = ver1.snapshot as any;
    const s2 = ver2.snapshot as any;

    const metaFields = ['nombre', 'fecha_emision', 'hora_inicio', 'hora_fin', 'duracion_total', 'estado'];

    const metadatos = metaFields
      .map((field) => {
        const before = s1[field];
        const after = s2[field];
        if (String(before) === String(after)) return null;
        return { campo: field, antes: before, despues: after };
      })
      .filter(Boolean);

    const segs1: any[] = s1.segmentos ?? [];
    const segs2: any[] = s2.segmentos ?? [];

    // usar "orden" como clave lógica
    const map1 = new Map<number, any>();
    segs1.forEach((s) => map1.set(s.orden, s));
    const map2 = new Map<number, any>();
    segs2.forEach((s) => map2.set(s.orden, s));

    const ordenes = new Set<number>([...map1.keys(), ...map2.keys()]);

    const segmentos_modificados: any[] = [];
    const segmentos_agregados: any[] = [];
    const segmentos_eliminados: any[] = [];

    for (const ord of ordenes) {
      const a = map1.get(ord);
      const b = map2.get(ord);

      if (a && !b) {
        segmentos_eliminados.push(a);
        continue;
      }
      if (!a && b) {
        segmentos_agregados.push(b);
        continue;
      }

      // ambos existen -> ver cambios
      const camposSegmento = ['titulo', 'tipo_contenido', 'duracion', 'descripcion', 'observaciones'];
      const cambios = camposSegmento
        .map((campo) => {
          const antes = a[campo];
          const despues = b[campo];
          if (String(antes) === String(despues)) return null;
          return { campo, antes, despues };
        })
        .filter(Boolean);

      if (cambios.length > 0) {
        segmentos_modificados.push({
          orden: ord,
          antes: a,
          despues: b,
          cambios,
        });
      }
    }

    return {
      versiones: { v1, v2 },
      metadatos,
      segmentos: {
        agregados: segmentos_agregados,
        eliminados: segmentos_eliminados,
        modificados: segmentos_modificados,
      },
    };
  }

  // --------------------------------------------------------------------------
  // 🟦 10. VERSIONAMIENTO – RESTAURAR VERSIÓN
  // --------------------------------------------------------------------------
  async restaurarVersion(id_escaleta: number, version: number, user: any) {
    const v = await this.obtenerVersion(id_escaleta, version);
    const snapshot = v.snapshot as any;

    return this.prisma.$transaction(async (tx) => {
      // restaurar escaleta
      await tx.escaleta.update({
        where: { id_escaleta },
        data: {
          nombre: snapshot.nombre,
          fecha_emision: snapshot.fecha_emision,
          hora_inicio: snapshot.hora_inicio,
          hora_fin: snapshot.hora_fin,
          duracion_total: snapshot.duracion_total,
          version: snapshot.version + 1,
        },
      });

      // eliminar segmentos actuales
      await tx.segmento.deleteMany({ where: { id_escaleta } });

      // restaurar segmentos previos
      for (const seg of snapshot.segmentos) {
        await tx.segmento.create({
          data: {
            id_escaleta,
            orden: seg.orden,
            titulo: seg.titulo,
            tipo_contenido: seg.tipo_contenido,
            descripcion: seg.descripcion,
            duracion: seg.duracion,
            observaciones: seg.observaciones,
          },
        });
      }

      // historial
      await tx.historial.create({
        data: {
          modulo: 'Escaletas',
          entidad_afectada: 'escaleta',
          accion: 'restaurar_version',
          detalle: { version },
          id_usuario: user.id_usuario,
          id_escaleta,
        },
      });

      return { message: `Escaleta restaurada a versión ${version}` };
    });
  }
}
