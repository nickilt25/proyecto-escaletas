import { Module } from '@nestjs/common';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';

import { UsuariosModule } from '../usuarios/usuarios.module';
import { ProgramasModule } from '../programas/programas.module';
import { PresentadoresModule } from '../presentadores/presentadores.module';
import { InvitadosModule } from '../invitados/invitados.module';

@Module({
  imports: [
    UsuariosModule,
    ProgramasModule,      // 👈 NECESARIO PARA RESOLVER ProgramasService
    PresentadoresModule,
    InvitadosModule,
  ],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
