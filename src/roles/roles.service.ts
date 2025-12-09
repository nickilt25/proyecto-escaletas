import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateRoleDto) {
    return this.prisma.rol.create({ data: dto });
  }

  findAll() {
    return this.prisma.rol.findMany({
      include: { permisos: { include: { permiso: true } } },
    });
  }

  findOne(id: number) {
    return this.prisma.rol.findUnique({
      where: { id_rol: id },
      include: { permisos: { include: { permiso: true } } },
    });
  }

  update(id: number, dto: CreateRoleDto) {
    return this.prisma.rol.update({ where: { id_rol: id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.rol.delete({ where: { id_rol: id } });
  }
}
