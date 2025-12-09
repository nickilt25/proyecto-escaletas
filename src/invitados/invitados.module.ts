import { Module } from '@nestjs/common';
import { InvitadosService } from './invitados.service';
import { InvitadosController } from './invitados.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [InvitadosController],
  providers: [InvitadosService, PrismaService],
  exports: [InvitadosService],
})
export class InvitadosModule {}
