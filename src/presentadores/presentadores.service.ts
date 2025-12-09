import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePresentadorDto } from './dto/create-presentador.dto';
import { UpdatePresentadorDto } from './dto/update-presentador.dto';

@Injectable()
export class PresentadoresService {
  constructor(private prisma: PrismaService) {}

  // ------------------------------------------------------------------
  // ✔ CREAR PRESENTADOR (Administrador y Productor)
  // ------------------------------------------------------------------
  async create(dto: CreatePresentadorDto, user: any) {
    const roles = user.roles || [];

    if (!roles.includes('Administrador') && !roles.includes('Productor')) {
      throw new ForbiddenException('No tienes permiso para crear presentadores');
    }

    const presentador = await this.prisma.presentador.create({
      data: {
        nombre: dto.nombre,
        tipo: dto.tipo,
        estado: dto.estado ?? 'activo',
        contacto: dto.contacto ?? null,   // <-- NUEVO CAMPO
      },
    });

    await this.prisma.historial.create({
      data: {
        modulo: 'Participaciones',
        entidad_afectada: 'presentador',
        accion: 'crear',
        detalle: { id_presentador: presentador.id_presentador },
        id_usuario: user.id_usuario,
      },
    });

    return presentador;
  }

  // ------------------------------------------------------------------
  // ✔ LISTAR PRESENTADORES (Administrador, Productor y Presentador)
  // ------------------------------------------------------------------
  async findAll(user: any) {
    const roles = user.roles || [];

    if (
      !roles.includes('Administrador') &&
      !roles.includes('Productor') &&
      !roles.includes('Presentador')
    ) {
      throw new ForbiddenException('No tienes permiso para ver presentadores');
    }

    return this.prisma.presentador.findMany({
      where: { estado: 'activo' },
      orderBy: { id_presentador: 'desc' },
    });
  }

  async findAllSimple() {
    return this.prisma.presentador.findMany();
  }

  // ------------------------------------------------------------------
  // ✔ OBTENER UN PRESENTADOR
  // ------------------------------------------------------------------
  async findOne(id_presentador: number, user: any) {
    const roles = user.roles || [];

    if (
      !roles.includes('Administrador') &&
      !roles.includes('Productor') &&
      !roles.includes('Presentador')
    ) {
      throw new ForbiddenException('No tienes permiso para ver este recurso');
    }

    const p = await this.prisma.presentador.findUnique({
      where: { id_presentador },
    });

    if (!p) throw new NotFoundException('Presentador no encontrado');

    return p;
  }

  // ------------------------------------------------------------------
  // ✔ EDITAR PRESENTADOR (Administrador y Productor)
  // ------------------------------------------------------------------
  async update(id_presentador: number, dto: UpdatePresentadorDto, user: any) {
    const roles = user.roles || [];

    if (!roles.includes('Administrador') && !roles.includes('Productor')) {
      throw new ForbiddenException('No tienes permiso para editar presentadores');
    }

    const presentador = await this.prisma.presentador.findUnique({
      where: { id_presentador },
    });

    if (!presentador) throw new NotFoundException('Presentador no encontrado');

    const updated = await this.prisma.presentador.update({
      where: { id_presentador },
      data: {
        nombre: dto.nombre ?? presentador.nombre,
        tipo: dto.tipo ?? presentador.tipo,
        estado: dto.estado ?? presentador.estado,
        contacto: dto.contacto ?? presentador.contacto, // <-- NUEVO CAMBIO
      },
    });

    await this.prisma.historial.create({
      data: {
        modulo: 'Participaciones',
        entidad_afectada: 'presentador',
        accion: 'editar',
        detalle: {
          antes: presentador,
          despues: updated,
        },
        id_usuario: user.id_usuario,
      },
    });

    return updated;
  }

  // ------------------------------------------------------------------
  // ✔ ELIMINAR (INACTIVAR) PRESENTADOR
  // ------------------------------------------------------------------
  async inactivar(id_presentador: number, user: any) {
    const roles = user.roles || [];

    if (!roles.includes('Administrador')) {
      throw new ForbiddenException('Solo el administrador puede eliminar presentadores');
    }

    const presentador = await this.prisma.presentador.findUnique({
      where: { id_presentador },
    });

    if (!presentador) throw new NotFoundException('Presentador no encontrado');

    const updated = await this.prisma.presentador.update({
      where: { id_presentador },
      data: { estado: 'inactivo' },
    });

    await this.prisma.historial.create({
      data: {
        modulo: 'Participaciones',
        entidad_afectada: 'presentador',
        accion: 'eliminar',
        detalle: { id_presentador },
        id_usuario: user.id_usuario,
      },
    });

    return { message: 'Presentador inactivado', updated };
  }
}
