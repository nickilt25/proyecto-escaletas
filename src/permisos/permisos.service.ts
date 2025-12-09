import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePermisoDto } from './dto/create-permiso.dto';

@Injectable()
export class PermisosService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreatePermisoDto) {
    return this.prisma.permiso.create({ data: dto });
  }

  findAll() {
    return this.prisma.permiso.findMany();
  }

  findOne(id: number) {
    return this.prisma.permiso.findUnique({ where: { id_permiso: id } });
  }

  update(id: number, dto: CreatePermisoDto) {
    return this.prisma.permiso.update({ where: { id_permiso: id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.permiso.delete({ where: { id_permiso: id } });
  }

  // Asignar permisos a un rol
  async assignToRole(id_rol: number, id_permiso: number) {
    return this.prisma.rolPermiso.create({
      data: { id_rol, id_permiso },
    });
  }

  // Asignar permisos a un usuario
  async assignToUser(id_usuario: number, id_permiso: number) {
    return this.prisma.usuarioPermiso.create({
      data: { id_usuario, id_permiso, tipo: 'asignado' },
    });
  }

  async removeFromUser(id_usuario: number, id_permiso: number) {
    return this.prisma.usuarioPermiso.delete({
      where: { id_usuario_id_permiso: { id_usuario, id_permiso } },
    });
  }

  async removeFromRole(id_rol: number, id_permiso: number) {
    return this.prisma.rolPermiso.delete({
      where: { id_rol_id_permiso: { id_rol, id_permiso } },
    });
  }
}
