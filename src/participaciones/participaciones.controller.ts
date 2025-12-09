import { Body, Controller, Delete, Param, ParseIntPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ParticipacionesService } from './participaciones.service';
import { AssignPresentadoresDto } from './dto/assign-presentadores.dto';
import { AssignInvitadoDto } from './dto/assign-invitado.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('segmentos')
export class ParticipacionesController {
  constructor(private readonly service: ParticipacionesService) {}

  // -------- PRESENTADORES --------
  @Post(':id/assign-presentadores')
  @Roles('Administrador', 'Productor')
  assignPresentadores(
    @Param('id', ParseIntPipe) id_segmento: number,
    @Body() dto: AssignPresentadoresDto,
    @Req() req: any,
  ) {
    return this.service.assignPresentadoresToSegmento(id_segmento, dto, req.user);
  }

  @Delete(':id/unassign-presentador/:idPresentador')
  @Roles('Administrador', 'Productor')
  unassignPresentador(
    @Param('id', ParseIntPipe) id_segmento: number,
    @Param('idPresentador', ParseIntPipe) id_presentador: number,
    @Req() req: any,
  ) {
    return this.service.unassignPresentador(id_segmento, id_presentador, req.user);
  }

  // -------- INVITADOS --------
  @Post(':id/assign-invitado')
  @Roles('Administrador', 'Productor')
  assignInvitado(
    @Param('id', ParseIntPipe) id_segmento: number,
    @Body() dto: AssignInvitadoDto,
    @Req() req: any,
  ) {
    return this.service.assignInvitadoToSegmento(id_segmento, dto, req.user);
  }

  @Delete(':id/unassign-invitado/:idInvitado')
  @Roles('Administrador', 'Productor')
  unassignInvitado(
    @Param('id', ParseIntPipe) id_segmento: number,
    @Param('idInvitado', ParseIntPipe) id_invitado: number,
    @Query('fecha') fecha_entrevista_iso: string,
    @Req() req: any,
  ) {
    // fecha en query: ?fecha=2025-11-10T13:00:00Z
    return this.service.unassignInvitado(id_segmento, id_invitado, fecha_entrevista_iso, req.user);
  }
}
