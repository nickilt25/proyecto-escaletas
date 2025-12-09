import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Put,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { PlantillasService } from './plantillas.service';
import { CreatePlantillaDto } from './dto/create-plantilla.dto';
import { UpdatePlantillaDto } from './dto/update-plantilla.dto';
import { CopyPlantillaDto } from './dto/copy-plantilla.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('plantillas')
export class PlantillasController {
  constructor(private service: PlantillasService) {}

  // 🧱 Crear
  @Post()
  @Roles('Productor', 'Administrador')
  async create(@Body() dto: CreatePlantillaDto, @Req() req: any) {
    return this.service.create(dto, req.user);
  }

  // 📋 Listar
  @Get()
  @Roles('Productor', 'Administrador')
  async findAll(@Req() req: any) {
    return this.service.findAll(req.user);
  }

  // 🔍 Ver una
  @Get(':id')
  @Roles('Productor', 'Administrador')
  async findOne(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.service.findOne(id, req.user);
  }

  // 📄 Copiar
  @Post(':id/copiar')
  @Roles('Productor', 'Administrador')
  async copy(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CopyPlantillaDto,
    @Req() req: any,
  ) {
    return this.service.copy(id, req.user, { id_programa: dto.id_programa });
  }

  // ✏️ Editar
  @Put(':id')
  @Roles('Productor', 'Administrador')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePlantillaDto,
    @Req() req: any,
  ) {
    return this.service.update(id, dto, req.user);
  }

  // 🚫 Eliminar (lógica)
  @Delete(':id')
  @Roles('Productor', 'Administrador')
  async remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.service.remove(id, req.user);
  }
}
