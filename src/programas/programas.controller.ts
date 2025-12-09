import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ProgramasService } from './programas.service';
import { CreateProgramaDto } from './dto/create-programa.dto';
import { UpdateProgramaDto } from './dto/update-programa.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('programas')
export class ProgramasController {
  constructor(private readonly service: ProgramasService) {}

  @Roles('Administrador')
  @Post()
  create(@Body() dto: CreateProgramaDto, @Req() req: any) {
    return this.service.create(dto, req.user);
  }

  @Roles('Administrador', 'Productor')
  @Get()
  findAll(@Req() req: any) {
    return this.service.findAll(req.user);
  }

  @Roles('Administrador', 'Productor')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Roles('Administrador')
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProgramaDto, @Req() req: any) {
    return this.service.update(id, dto, req.user);
  }

  @Roles('Administrador')
  @Delete(':id')
  deactivate(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.service.deactivate(id, req.user);
  }
}
