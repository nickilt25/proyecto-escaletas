import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { RolesModule } from './roles/roles.module';
import { PermisosModule } from './permisos/permisos.module';
import { HistorialModule } from './historial/historial.module';
import { PlantillasModule } from './plantillas/plantillas.module';
import { ProgramasModule } from './programas/programas.module';
import { EscaletasService } from './escaletas/escaletas.service';
import { EscaletasController } from './escaletas/escaletas.controller';
import { EscaletasModule } from './escaletas/escaletas.module';
import { ExportService } from './export/export.service';
import { PrismaModule } from './prisma/prisma.module';
import { SegmentosModule } from './segmentos/segmentos.module';
import { PresentadoresModule } from './presentadores/presentadores.module';
import { InvitadosModule } from './invitados/invitados.module';
import { ParticipacionesModule } from './participaciones/participaciones.module';
import { AppController } from './app.controller';
import { EscaletasWsModule } from './escaletas/escaletas-ws.module';
import { EmailModule } from './email/email.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { ExportModule } from './export/export.module';
import { ReportesModule } from './reportes/reportes.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60,      // ventana de 60 segundos
        limit: 20,    // máximo 20 requests por IP en 60s (global)
      },
    ]),
    PrismaModule,
    AuthModule,
    UsuariosModule,
    RolesModule,
    PermisosModule,
    HistorialModule,
    PlantillasModule,
    ProgramasModule,
    EscaletasModule,
    SegmentosModule,
    PresentadoresModule,
    InvitadosModule,
    ParticipacionesModule,
    EscaletasWsModule,
    EmailModule,
    ExportModule,
    ReportesModule,
  ],
  providers: [EscaletasService, ExportService],
  controllers: [EscaletasController, AppController],
})
export class AppModule {}
