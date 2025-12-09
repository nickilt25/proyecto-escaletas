import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AssignPresentadoresDto } from './dto/assign-presentadores.dto';
import { AssignInvitadoDto } from './dto/assign-invitado.dto';

@Injectable()
export class ParticipacionesService {
  constructor(private prisma: PrismaService) {}

  private async assertCanOperateOnSegmento(id_segmento: number, user: any) {
    const roles = user.roles || [];
    const segmento = await this.prisma.segmento.findUnique({ where: { id_segmento } });
    if (!segmento) throw new NotFoundException('Segmento no encontrado');

    const escaleta = await this.prisma.escaleta.findUnique({
      where: { id_escaleta: segmento.id_escaleta },
    });
    if (!escaleta) throw new NotFoundException('Escaleta no encontrada');

    if (roles.includes('Administrador')) return escaleta;

    if (roles.includes('Productor')) {
      const asig = await this.prisma.usuarioPrograma.findMany({
        where: { id_usuario: user.id_usuario },
        select: { id_programa: true },
      });
      const ids = asig.map(a => a.id_programa);
      if (!ids.includes(escaleta.id_programa)) {
        throw new ForbiddenException('No puedes operar sobre segmentos de otro programa');
      }
      return escaleta;
    }

    throw new ForbiddenException('No tienes permiso para asignar participaciones');
  }

  // ------- Presentadores ↔ Segmento --------
  async assignPresentadoresToSegmento(id_segmento: number, dto: AssignPresentadoresDto, user: any) {
    const escaleta = await this.assertCanOperateOnSegmento(id_segmento, user);

    // upsert por cada presentador
    for (const p of dto.presentadores) {
      await this.prisma.segmentoPresentador.upsert({
        where: {
          id_segmento_id_presentador: {
            id_segmento,
            id_presentador: p.id_presentador,
          },
        },
        update: {
          rol_en_segmento: p.rol_en_segmento ?? 'Conduce',
        },
        create: {
          id_segmento,
          id_presentador: p.id_presentador,
          rol_en_segmento: p.rol_en_segmento ?? 'Conduce',
        },
      });
    }

    await this.prisma.historial.create({
        data: {
            modulo: 'Participaciones',
            entidad_afectada: 'segmento_presentador',
            accion: 'asignar',
            detalle: JSON.parse(
            JSON.stringify({ id_segmento, presentadores: dto.presentadores }),
            ), // ✅ convierte a JSON nativo
            id_usuario: user.id_usuario,
            id_escaleta: escaleta.id_escaleta,
        },
    });

    return { message: 'Presentadores asignados', id_segmento };
  }

  async unassignPresentador(id_segmento: number, id_presentador: number, user: any) {
    const escaleta = await this.assertCanOperateOnSegmento(id_segmento, user);

    await this.prisma.segmentoPresentador.delete({
      where: { id_segmento_id_presentador: { id_segmento, id_presentador } },
    });

    await this.prisma.historial.create({
      data: {
        modulo: 'Participaciones',
        entidad_afectada: 'segmento_presentador',
        accion: 'desasignar',
        detalle: { id_segmento, id_presentador },
        id_usuario: user.id_usuario,
        id_escaleta: escaleta.id_escaleta,
      },
    });

    return { message: 'Presentador desasignado', id_segmento, id_presentador };
  }

  // ------- Invitados ↔ Segmento --------
  async assignInvitadoToSegmento(id_segmento: number, dto: AssignInvitadoDto, user: any) {
    const escaleta = await this.assertCanOperateOnSegmento(id_segmento, user);

    // valida que el invitado exista
    const inv = await this.prisma.invitado.findUnique({ where: { id_invitado: dto.id_invitado } });
    if (!inv) throw new NotFoundException('Invitado no encontrado');

    const fecha = new Date(dto.fecha_entrevista);

    await this.prisma.segmentoInvitado.create({
      data: {
        id_segmento,
        id_invitado: dto.id_invitado,
        fecha_entrevista: fecha,
        tema: dto.tema,
      },
    });

    await this.prisma.historial.create({
      data: {
        modulo: 'Participaciones',
        entidad_afectada: 'segmento_invitado',
        accion: 'asignar',
        detalle: { id_segmento, id_invitado: dto.id_invitado, fecha_entrevista: fecha, tema: dto.tema },
        id_usuario: user.id_usuario,
        id_escaleta: escaleta.id_escaleta,
      },
    });

    return { message: 'Invitado asignado', id_segmento, id_invitado: dto.id_invitado };
  }

  async unassignInvitado(id_segmento: number, id_invitado: number, fecha_entrevista_iso: string, user: any) {
    const escaleta = await this.assertCanOperateOnSegmento(id_segmento, user);

    const fecha = new Date(fecha_entrevista_iso);

    await this.prisma.segmentoInvitado.delete({
      where: {
        id_segmento_id_invitado_fecha_entrevista: {
          id_segmento,
          id_invitado,
          fecha_entrevista: fecha,
        },
      },
    });

    await this.prisma.historial.create({
      data: {
        modulo: 'Participaciones',
        entidad_afectada: 'segmento_invitado',
        accion: 'desasignar',
        detalle: { id_segmento, id_invitado, fecha_entrevista: fecha },
        id_usuario: user.id_usuario,
        id_escaleta: escaleta.id_escaleta,
      },
    });

    return { message: 'Invitado desasignado', id_segmento, id_invitado };
  }
}
