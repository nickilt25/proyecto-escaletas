import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { InvitadosService } from './invitados.service';
import { CreateInvitadoDto } from './dto/create-invitado.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('invitados')
export class InvitadosController {
  constructor(private readonly service: InvitadosService) {}

  @Post()
  @Roles('Administrador', 'Productor')
  create(@Body() dto: CreateInvitadoDto, @Req() req: any) {
    return this.service.create(dto, req.user);
  }

  @Get()
  @Roles('Administrador', 'Productor', 'Presentador')
  findAll(@Req() req: any) {
    return this.service.findAll(req.user);
  }
}
