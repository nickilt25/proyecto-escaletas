// src/export/export.controller.ts
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Res,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ExportService } from './export.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('export')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  // PDF directo
  @Get('escaletas/:id/pdf')
  @Roles('Administrador', 'Productor')
  async escaletaPdf(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const buffer = await this.exportService.exportEscaletaPdf(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="escaleta-${id}.pdf"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  // Word directo
  @Get('escaletas/:id/word')
  @Roles('Administrador', 'Productor')
  async escaletaWord(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const buffer = await this.exportService.exportEscaletaWord(id);
    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="escaleta-${id}.docx"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  // endpoint genérico ?format=pdf|word (opcional)
  @Get('escaletas/:id')
  @Roles('Administrador', 'Productor')
  async escaletaGeneric(
    @Param('id', ParseIntPipe) id: number,
    @Query('format') format: 'pdf' | 'word' = 'pdf',
    @Res() res: Response,
  ) {
    if (format === 'word') {
      return this.escaletaWord(id, res);
    }
    return this.escaletaPdf(id, res);
  }
}
