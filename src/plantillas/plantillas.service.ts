import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePlantillaDto } from './dto/create-plantilla.dto';
import { UpdatePlantillaDto } from './dto/update-plantilla.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class PlantillasService {
  constructor(private prisma: PrismaService) {}

  // 🧱 Crear plantilla
  async create(dto: CreatePlantillaDto, user: any) {
    const isAdmin = user.roles?.includes('Administrador');
    const isProductor = user.roles?.includes('Productor');

    if (!isAdmin && !isProductor) {
      throw new ForbiddenException('No tienes permisos para crear plantillas');
    }

    // Si es Productor, asociar su programa automáticamente
    let id_programa = dto.id_programa ?? null;
    if (isProductor) {
      const userPrograma = await this.prisma.usuarioPrograma.findFirst({
        where: { id_usuario: user.id_usuario },
      });
      if (!userPrograma)
        throw new BadRequestException('El productor no tiene programa asignado');
      id_programa = userPrograma.id_programa;
    }

    const newPlantilla = await this.prisma.plantilla.create({
      data: {
        nombre: dto.nombre,
        descripcion: dto.descripcion,
        estructura: dto.estructura as unknown as Prisma.InputJsonValue,
        es_global: dto.es_global ?? false,
        creado_por: user.id_usuario,
        id_programa,
        estado: 'activa',
      },
    });

    return newPlantilla;
  }

  // 📋 Listar plantillas (solo activas)
  async findAll(user: any) {
    const isAdmin = user.roles.includes('Administrador');
    const isProductor = user.roles.includes('Productor');

    if (!isAdmin && !isProductor) {
      throw new ForbiddenException('No tienes permiso para ver plantillas');
    }

    return this.prisma.plantilla.findMany({
      where: { estado: 'activa' },
      orderBy: { fecha_creacion: 'desc' },
    });
  }

  // 🔍 Obtener una plantilla (solo activa)
  async findOne(id: number, user: any) {
    const plantilla = await this.prisma.plantilla.findUnique({
      where: { id_plantilla: id },
    });
    if (!plantilla || plantilla.estado === 'inactiva')
      throw new NotFoundException('Plantilla no encontrada o inactiva');

    const isAdmin = user.roles?.includes('Administrador');
    const isCreador = plantilla.creado_por === user.id_usuario;

    if (!isAdmin && !isCreador && !plantilla.es_global)
      throw new ForbiddenException('No tienes acceso a esta plantilla');

    return plantilla;
  }

  // 📄 Copiar plantilla
  async copy(id: number, user: any, opts: { id_programa?: number } = {}) {
    const plantilla = await this.findOne(id, user);

    const isAdmin = user.roles?.includes('Administrador');
    const isProductor = user.roles?.includes('Productor');
    if (!isAdmin && !isProductor)
      throw new ForbiddenException('No tienes permisos para copiar plantillas');

    let id_programa = opts.id_programa ?? plantilla.id_programa;
    if (isProductor) {
      const userPrograma = await this.prisma.usuarioPrograma.findFirst({
        where: { id_usuario: user.id_usuario },
      });
      if (!userPrograma)
        throw new BadRequestException('El productor no tiene programa asignado');
      id_programa = userPrograma.id_programa;
    }

    return this.prisma.$transaction(async (tx) => {
      const nueva = await tx.plantilla.create({
        data: {
          nombre: `${plantilla.nombre} (Copia)`,
          descripcion: plantilla.descripcion,
          estructura: plantilla.estructura as Prisma.InputJsonValue,
          version: (plantilla.version ?? 1) + 1,
          es_global: false,
          creado_por: user.id_usuario,
          id_programa,
          id_plantilla_origen: plantilla.id_plantilla,
          estado: 'activa',
        },
      });
      return nueva;
    });
  }

  // ✏️ Editar plantilla
  async update(id: number, dto: UpdatePlantillaDto, user: any) {
    const plantilla = await this.prisma.plantilla.findUnique({
      where: { id_plantilla: id },
    });
    if (!plantilla || plantilla.estado === 'inactiva')
      throw new NotFoundException('Plantilla no encontrada o inactiva');

    const isAdmin = user.roles?.includes('Administrador');
    const isCreador = plantilla.creado_por === user.id_usuario;

    if (!isAdmin && !isCreador)
      throw new ForbiddenException('No tienes permisos para editar esta plantilla');

    return this.prisma.plantilla.update({
      where: { id_plantilla: id },
      data: {
        nombre: dto.nombre ?? plantilla.nombre,
        descripcion: dto.descripcion ?? plantilla.descripcion,
        estructura: dto.estructura
          ? (dto.estructura as unknown as Prisma.InputJsonValue)
          : (plantilla.estructura as Prisma.InputJsonValue),
      },
    });
  }

  // 🚫 Eliminación lógica
  async remove(id: number, user: any) {
    const plantilla = await this.prisma.plantilla.findUnique({
      where: { id_plantilla: id },
    });
    if (!plantilla || plantilla.estado === 'inactiva')
      throw new NotFoundException('Plantilla no encontrada o ya inactiva');

    const isAdmin = user.roles?.includes('Administrador');
    const isCreador = plantilla.creado_por === user.id_usuario;

    if (!isAdmin && !isCreador)
      throw new ForbiddenException('No tienes permisos para eliminar esta plantilla');

    const escaletaExist = await this.prisma.escaleta.findFirst({
      where: { id_plantilla: id },
    });
    if (escaletaExist)
      throw new BadRequestException('No se puede eliminar una plantilla con escaletas asociadas');

    return this.prisma.plantilla.update({
      where: { id_plantilla: id },
      data: { estado: 'inactiva' },
    });
  }
}
