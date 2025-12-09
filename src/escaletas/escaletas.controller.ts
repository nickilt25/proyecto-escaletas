import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
  Req,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { EscaletasService } from './escaletas.service';
import { CreateEscaletaDto } from './dto/create-escaleta.dto';
import { UpdateEscaletaDto } from './dto/update-escaleta.dto';
import { CambiarEstadoDto } from './dto/cambiar-estado.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('escaletas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EscaletasController {
  constructor(private readonly escaletasService: EscaletasService) {}

  @Get()
  @Roles('Administrador', 'Productor', 'Presentador')
  findAll(@Req() req: any) {
    return this.escaletasService.findAll(req.user);
  }

  @Post()
  @Roles('Productor', 'Administrador')
  create(@Body() dto: CreateEscaletaDto, @Req() req: any) {
    return this.escaletasService.create(dto, req.user);
  }

  @Get(':id')
  @Roles('Productor', 'Administrador', 'Presentador')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.escaletasService.findOne(id, req.user);
  }

  @Put(':id')
  @Roles('Productor', 'Administrador')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEscaletaDto,
    @Req() req: any,
  ) {
    return this.escaletasService.update(id, dto, req.user);
  }

  @Post(':id/cambiar-estado')
  @Roles('Productor', 'Administrador')
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CambiarEstadoDto,
    @Req() req: any,
  ) {
    return this.escaletasService.cambiarEstado(id, dto, req.user);
  }

  // --------------------------------------------------------------------------
  // VERSIONAMIENTO
  // --------------------------------------------------------------------------

  @Get(':id/versiones')
  @Roles('Administrador', 'Productor')
  listarVersiones(@Param('id', ParseIntPipe) id: number) {
    return this.escaletasService.listarVersiones(id);
  }

  @Get(':id/versiones/:version')
  @Roles('Administrador', 'Productor')
  obtenerVersion(
    @Param('id', ParseIntPipe) id: number,
    @Param('version', ParseIntPipe) version: number,
  ) {
    return this.escaletasService.obtenerVersion(id, version);
  }

  @Post(':id/restaurar/:version')
  @Roles('Administrador', 'Productor')
  restaurar(
    @Param('id', ParseIntPipe) id: number,
    @Param('version', ParseIntPipe) version: number,
    @Req() req: any,
  ) {
    return this.escaletasService.restaurarVersion(id, version, req.user);
  }

  @Get(':id/versiones/diff/:v1/:v2')
  @Roles('Administrador', 'Productor')
  compararVersiones(
    @Param('id', ParseIntPipe) id: number,
    @Param('v1', ParseIntPipe) v1: number,
    @Param('v2', ParseIntPipe) v2: number,
  ) {
    return this.escaletasService.compararVersiones(id, v1, v2);
  }
}
