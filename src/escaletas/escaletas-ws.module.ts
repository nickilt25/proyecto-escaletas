import { Module } from '@nestjs/common';
import { EscaletasGateway } from './escaletas.gateway';
import { EscaletasService } from './escaletas.service';
import { SegmentosService } from 'src/segmentos/segmentos.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'supersecret', // debe coincidir con tu AuthModule
    }),
  ],
  providers: [
    EscaletasGateway,
    EscaletasService,
    SegmentosService,
    PrismaService,
  ],
})
export class EscaletasWsModule {}
