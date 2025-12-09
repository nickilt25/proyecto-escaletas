import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { UsuariosService } from './usuarios.service';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

import { CrearUsuarioDto } from './dto/crear-usuario.dto';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto';
import { AsignarRolDto } from './dto/asignar-rol.dto';
import { AsignarPermisoDto } from './dto/asignar-permiso.dto';
import { AsignarProgramaDto } from './dto/asignar-programa.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Administrador')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  findAll() {
    return this.usuariosService.findAllConRelaciones();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.findOneConRelaciones(id);
  }

  @Post()
  create(@Body() dto: CrearUsuarioDto) {
    return this.usuariosService.create(dto);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarUsuarioDto,
  ) {
    return this.usuariosService.update(id, dto);
  }

  @Delete(':id')
  inactivar(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.inactivar(id);
  }

  // ---------------- ROLES ----------------
  @Post(':id/asignar-rol')
  asignarRol(@Param('id', ParseIntPipe) id: number, @Body() dto: AsignarRolDto) {
    return this.usuariosService.asignarRol(id, dto.id_rol);
  }

  @Post(':id/remover-rol')
  removerRol(@Param('id', ParseIntPipe) id: number, @Body() dto: AsignarRolDto) {
    return this.usuariosService.removerRol(id, dto.id_rol);
  }

  // ---------------- PERMISOS ----------------
  @Post(':id/asignar-permiso')
  asignarPermiso(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AsignarPermisoDto,
  ) {
    return this.usuariosService.asignarPermiso(id, dto.id_permiso);
  }

  @Post(':id/remover-permiso')
  removerPermiso(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AsignarPermisoDto,
  ) {
    return this.usuariosService.removerPermiso(id, dto.id_permiso);
  }

  // ---------------- PROGRAMAS ----------------
  @Post(':id/asignar-programa')
  asignarPrograma(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AsignarProgramaDto,
  ) {
    return this.usuariosService.asignarPrograma(id, dto.id_programa);
  }

  @Post(':id/remover-programa')
  removerPrograma(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AsignarProgramaDto,
  ) {
    return this.usuariosService.removerPrograma(id, dto.id_programa);
  }
}
