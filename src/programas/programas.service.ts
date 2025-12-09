import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProgramaDto } from './dto/create-programa.dto';
import { UpdateProgramaDto } from './dto/update-programa.dto';

@Injectable()
export class ProgramasService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateProgramaDto, user: any) {
    if (!user.roles.includes('Administrador')) {
      throw new ForbiddenException('Solo el administrador puede crear programas');
    }

    return this.prisma.programa.create({
      data: {
        nombre: dto.nombre,
        descripcion: dto.descripcion,
        tipo: dto.tipo,
        duracion: dto.duracion,
        frecuencia: dto.frecuencia,
      },
    });
  }

  async findAll(user: any) {
    const isAdmin = user.roles.includes('Administrador');
    const isProductor = user.roles.includes('Productor');
    if (!isAdmin && !isProductor) {
      throw new ForbiddenException('No tienes permiso para ver programas');
    }

    return this.prisma.programa.findMany({ where: { estado: 'activo' } });
  }

  async findAllInternal() {
    return this.prisma.programa.findMany();
  }

  async findOne(id: number) {
    const programa = await this.prisma.programa.findUnique({ where: { id_programa: id } });
    if (!programa) throw new NotFoundException('Programa no encontrado');
    return programa;
  }

  async update(id: number, dto: UpdateProgramaDto, user: any) {
    if (!user.roles.includes('Administrador')) {
      throw new ForbiddenException('Solo el administrador puede editar programas');
    }
    return this.prisma.programa.update({
      where: { id_programa: id },
      data: dto,
    });
  }

  async deactivate(id: number, user: any) {
    if (!user.roles.includes('Administrador')) {
      throw new ForbiddenException('Solo el administrador puede desactivar programas');
    }
    return this.prisma.programa.update({
      where: { id_programa: id },
      data: { estado: 'inactivo' },
    });
  }
}
