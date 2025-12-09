import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateInvitadoDto } from './dto/create-invitado.dto';

@Injectable()
export class InvitadosService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateInvitadoDto, user: any) {
    const roles = user.roles || [];
    if (!roles.includes('Administrador') && !roles.includes('Productor')) {
      throw new ForbiddenException('No tienes permiso para crear invitados');
    }

    const invitado = await this.prisma.invitado.create({
      data: {
        nombre_invitado: dto.nombre_invitado,
        tipo: dto.tipo,
        cargo: dto.cargo,
        contacto: dto.contacto,
      },
    });

    await this.prisma.historial.create({
      data: {
        modulo: 'Participaciones',
        entidad_afectada: 'invitado',
        accion: 'crear',
        detalle: { id_invitado: invitado.id_invitado },
        id_usuario: user.id_usuario,
      },
    });

    return invitado;
  }

  async findAll(user: any) {
    const roles = user.roles || [];
    if (!roles.includes('Administrador') && !roles.includes('Productor') && !roles.includes('Presentador')) {
      throw new ForbiddenException('No tienes permiso para ver invitados');
    }
    return this.prisma.invitado.findMany({
      orderBy: { id_invitado: 'desc' },
    });
  }

  async findAllInternal() {
    return this.prisma.invitado.findMany();
  }

}
