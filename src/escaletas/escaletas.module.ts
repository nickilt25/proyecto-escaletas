import { Module } from '@nestjs/common';
import { EscaletasController } from './escaletas.controller';
import { EscaletasService } from './escaletas.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ExportService } from 'src/export/export.service';
import { SegmentosModule } from 'src/segmentos/segmentos.module'; // ✅ Importar aquí

@Module({
  imports: [SegmentosModule], // ✅ Esto permite usar SegmentosService dentro del controller
  controllers: [EscaletasController],
  providers: [EscaletasService, ExportService, PrismaService],
})
export class EscaletasModule {}
