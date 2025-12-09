import { Controller, Get, Post, Put, Delete, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common';
import { PermisosService } from './permisos.service';
import { CreatePermisoDto } from './dto/create-permiso.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('permisos')
export class PermisosController {
  constructor(private readonly permisosService: PermisosService) {}

  @Roles('Administrador')
  @Post()
  create(@Body() dto: CreatePermisoDto) {
    return this.permisosService.create(dto);
  }

  @Roles('Administrador')
  @Get()
  findAll() {
    return this.permisosService.findAll();
  }

  @Roles('Administrador')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.permisosService.findOne(id);
  }

  @Roles('Administrador')
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: CreatePermisoDto) {
    return this.permisosService.update(id, dto);
  }

  @Roles('Administrador')
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.permisosService.remove(id);
  }

  @Roles('Administrador')
  @Post('rol/:idRol/asignar/:idPermiso')
  assignToRole(@Param('idRol', ParseIntPipe) idRol: number, @Param('idPermiso', ParseIntPipe) idPermiso: number) {
    return this.permisosService.assignToRole(idRol, idPermiso);
  }

  @Roles('Administrador')
  @Post('usuario/:idUsuario/asignar/:idPermiso')
  assignToUser(@Param('idUsuario', ParseIntPipe) idUsuario: number, @Param('idPermiso', ParseIntPipe) idPermiso: number) {
    return this.permisosService.assignToUser(idUsuario, idPermiso);
  }

  @Roles('Administrador')
  @Delete('usuario/:idUsuario/remover/:idPermiso')
  removeFromUser(
    @Param('idUsuario', ParseIntPipe) idUsuario: number,
    @Param('idPermiso', ParseIntPipe) idPermiso: number,
  ) {
    return this.permisosService.removeFromUser(idUsuario, idPermiso);
  }

  @Roles('Administrador')
  @Delete('rol/:idRol/remover/:idPermiso')
  removeFromRole(
    @Param('idRol', ParseIntPipe) idRol: number,
    @Param('idPermiso', ParseIntPipe) idPermiso: number,
  ) {
    return this.permisosService.removeFromRole(idRol, idPermiso);
  }
}
