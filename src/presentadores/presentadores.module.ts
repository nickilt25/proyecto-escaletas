import { Module } from '@nestjs/common';
import { PresentadoresService } from './presentadores.service';
import { PresentadoresController } from './presentadores.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [PresentadoresController],
  providers: [PresentadoresService, PrismaService],
  exports: [PresentadoresService], // exportamos si otros módulos (como Participaciones) lo usan
})
export class PresentadoresModule {}
