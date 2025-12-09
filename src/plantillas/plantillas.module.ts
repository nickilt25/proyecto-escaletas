import { Module } from '@nestjs/common';
import { PlantillasService } from './plantillas.service';
import { PlantillasController } from './plantillas.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { HistorialModule } from 'src/historial/historial.module';

@Module({
  imports: [HistorialModule],
  controllers: [PlantillasController],
  providers: [PlantillasService, PrismaService],
  exports: [PlantillasService],
})
export class PlantillasModule {}
