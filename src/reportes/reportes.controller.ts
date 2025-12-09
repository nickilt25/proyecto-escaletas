// src/reportes/reportes.controller.ts
import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ReportesService } from './reportes.service';

@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  private sendPDF(res: Response, buffer: Buffer, filename: string) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"`,
    );
    res.send(buffer);
  }

  @Get('usuarios')
  async usuarios(@Res() res: Response) {
    const pdf = await this.reportesService.reporteUsuariosPDF();
    this.sendPDF(res, pdf, 'usuarios.pdf');
  }

  @Get('programas')
  async programas(@Res() res: Response) {
    const pdf = await this.reportesService.reporteProgramasPDF();
    this.sendPDF(res, pdf, 'programas.pdf');
  }

  @Get('presentadores')
  async presentadores(@Res() res: Response) {
    const pdf = await this.reportesService.reportePresentadoresPDF();
    this.sendPDF(res, pdf, 'presentadores.pdf');
  }

  @Get('invitados')
  async invitados(@Res() res: Response) {
    const pdf = await this.reportesService.reporteInvitadosPDF();
    this.sendPDF(res, pdf, 'invitados.pdf');
  }
}
