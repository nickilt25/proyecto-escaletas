import {
  Controller,
  Get,
  Query,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { HistorialService } from './historial.service';

@Controller('historial')
export class HistorialController {
  constructor(private readonly historialService: HistorialService) {}

  @Get()
  findAll(
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20,
  ) {
    return this.historialService.findAll({
      page: Number(page),
      pageSize: Number(pageSize),
    });
  }

  @Get('escaleta/:id')
  findByEscaleta(@Param('id', ParseIntPipe) id_escaleta: number) {
    return this.historialService.findByEscaleta(id_escaleta);
  }

  @Get('plantilla/:id')
  findByPlantilla(@Param('id', ParseIntPipe) id_plantilla: number) {
    return this.historialService.findByPlantilla(id_plantilla);
  }
}
