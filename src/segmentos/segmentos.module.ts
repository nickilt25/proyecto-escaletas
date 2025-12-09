import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SegmentosService } from './segmentos.service';

@Module({
  providers: [SegmentosService, PrismaService],
  exports: [SegmentosService], // 🔑 Esto lo hace visible para otros módulos
})
export class SegmentosModule {}
