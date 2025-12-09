import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { PresentadoresService } from './presentadores.service';
import { CreatePresentadorDto } from './dto/create-presentador.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('presentadores')
export class PresentadoresController {
  constructor(private readonly service: PresentadoresService) {}

  @Post()
  @Roles('Administrador', 'Productor')
  create(@Body() dto: CreatePresentadorDto, @Req() req: any) {
    return this.service.create(dto, req.user);
  }

  @Get()
  @Roles('Administrador', 'Productor', 'Presentador')
  findAll(@Req() req: any) {
    return this.service.findAll(req.user);
  }
}
