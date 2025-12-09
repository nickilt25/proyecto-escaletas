import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

import { CrearUsuarioDto } from './dto/crear-usuario.dto';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto';

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================================
  // LISTAR USUARIOS CON ROLES, PERMISOS Y PROGRAMAS
  // ============================================================================
async findAllConRelaciones() {
  const usuarios = await this.prisma.usuario.findMany({
    include: {
      roles: {
        where: { es_activo: true },
        include: { rol: true },   // <-- OBLIGATORIO PARA REPORTES
      },
      permisos: {
        include: { permiso: true },
      },
      programas: {
        include: { programa: true },
      },
    },
    orderBy: { id_usuario: 'asc' },
  });

  return usuarios.map((u) => this.mapUsuarioConRelaciones(u));
}

  // ============================================================================
  // OBTENER UN USUARIO
  // ============================================================================
  async findOneConRelaciones(id: number) {
    const u = await this.prisma.usuario.findUnique({
      where: { id_usuario: id },
      include: {
        roles: {
          include: { rol: true },
        },
        permisos: {
          include: { permiso: true },
        },
        programas: {
          include: { programa: true },
        },
      },
    });

    if (!u) throw new NotFoundException('Usuario no encontrado');
    return this.mapUsuarioConRelaciones(u);
  }

  // ============================================================================
  // CREAR USUARIO
  // ============================================================================
  async create(dto: CrearUsuarioDto) {
    const exists = await this.prisma.usuario.findUnique({
      where: { email: dto.email },
    });
    if (exists) throw new BadRequestException('El email ya está registrado');

    const hashed = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.usuario.create({
      data: {
        nombre: dto.nombre,
        apellido: dto.apellido,
        email: dto.email,
        contraseña: hashed,
        estado: 'activo',
      },
    });

    return this.findOneConRelaciones(user.id_usuario);
  }

  // ============================================================================
  // ACTUALIZAR USUARIO
  // ============================================================================
  async update(id: number, dto: ActualizarUsuarioDto) {
    const user = await this.prisma.usuario.findUnique({
      where: { id_usuario: id },
    });

    if (!user) throw new NotFoundException('Usuario no encontrado');

    let passwordHash: string | undefined = undefined;

    if (dto.password) {
      passwordHash = await bcrypt.hash(dto.password, 10);
    }

    await this.prisma.usuario.update({
      where: { id_usuario: id },
      data: {
        nombre: dto.nombre ?? user.nombre,
        apellido: dto.apellido ?? user.apellido,
        email: dto.email ?? user.email,
        estado: dto.estado ?? user.estado,
        contraseña: passwordHash ?? user.contraseña,
      },
    });

    return this.findOneConRelaciones(id);
  }

  // ============================================================================
  // INACTIVAR USUARIO (NO ELIMINAR)
  // ============================================================================
  async inactivar(id: number) {
    const user = await this.prisma.usuario.findUnique({
      where: { id_usuario: id },
    });

    if (!user) throw new NotFoundException('Usuario no encontrado');

    await this.prisma.usuario.update({
      where: { id_usuario: id },
      data: { estado: 'inactivo' },
    });

    return { message: 'Usuario inactivado correctamente' };
  }

  // ============================================================================
  // ROLES
  // ============================================================================
  async asignarRol(id_usuario: number, id_rol: number) {
    return this.prisma.usuarioRol.upsert({
      where: { id_usuario_id_rol: { id_usuario, id_rol } },
      update: { es_activo: true },
      create: { id_usuario, id_rol },
    });
  }

  async removerRol(id_usuario: number, id_rol: number) {
    return this.prisma.usuarioRol.update({
      where: { id_usuario_id_rol: { id_usuario, id_rol } },
      data: { es_activo: false },
    });
  }

  // ============================================================================
  // PERMISOS
  // ============================================================================
  async asignarPermiso(id_usuario: number, id_permiso: number) {
    return this.prisma.usuarioPermiso.upsert({
      where: { id_usuario_id_permiso: { id_usuario, id_permiso } },
      update: { tipo: 'asignado' },
      create: { id_usuario, id_permiso, tipo: 'asignado' },
    });
  }

  async removerPermiso(id_usuario: number, id_permiso: number) {
    return this.prisma.usuarioPermiso.update({
      where: { id_usuario_id_permiso: { id_usuario, id_permiso } },
      data: { tipo: 'revocado' },
    });
  }

  // ============================================================================
  // PROGRAMAS
  // ============================================================================
  async asignarPrograma(id_usuario: number, id_programa: number) {
    return this.prisma.usuarioPrograma.upsert({
      where: { id_usuario_id_programa: { id_usuario, id_programa } },
      update: {},
      create: {
        id_usuario,
        id_programa,
        rol_en_programa: 'miembro',
      },
    });
  }

  async removerPrograma(id_usuario: number, id_programa: number) {
    return this.prisma.usuarioPrograma.delete({
      where: { id_usuario_id_programa: { id_usuario, id_programa } },
    });
  }

  // ============================================================================
  // MAPEO DE ESTILO PARA FRONTEND
  // ============================================================================
  private mapUsuarioConRelaciones(u: any) {
    return {
      id_usuario: u.id_usuario,
      nombre: u.nombre,
      apellido: u.apellido,
      email: u.email,
      estado: u.estado,

      roles: (u.roles ?? [])
        .filter((r) => r.es_activo && r.rol)
        .map((r) => ({
          id_rol: r.rol.id_rol,
          nombre_rol: r.rol.nombre_rol,
        })),

      permisos: (u.permisos ?? []).map((p) => ({
        id_permiso: p.permiso.id_permiso,
        nombre_permiso: p.permiso.nombre_permiso,
      })),

      programas: (u.programas ?? []).map((p) => ({
        id_programa: p.programa.id_programa,
        nombre: p.programa.nombre,
      })),
    };
  }

}
