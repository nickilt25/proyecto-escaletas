import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { PresentadoresService } from 'src/presentadores/presentadores.service';
import { InvitadosService } from 'src/invitados/invitados.service';
import { ParticipacionesService } from './participaciones.service';
import { PresentadoresController } from 'src/presentadores/presentadores.controller';
import { InvitadosController } from 'src/invitados/invitados.controller';
import { ParticipacionesController } from './participaciones.controller';

@Module({
  controllers: [PresentadoresController, InvitadosController, ParticipacionesController],
  providers: [PrismaService, PresentadoresService, InvitadosService, ParticipacionesService],
})
export class ParticipacionesModule {}
