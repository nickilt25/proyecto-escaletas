// src/reportes/reportes.service.ts
import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';

import { UsuariosService } from '../usuarios/usuarios.service';
import { ProgramasService } from '../programas/programas.service';
import { PresentadoresService } from '../presentadores/presentadores.service';
import { InvitadosService } from '../invitados/invitados.service';

@Injectable()
export class ReportesService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly programasService: ProgramasService,
    private readonly presentadoresService: PresentadoresService,
    private readonly invitadosService: InvitadosService,
  ) {}

  // ============================================================
  // 🔧 UTILIDAD GLOBAL PARA ARMAR PDFs
  // ============================================================
  private async buildPdf(
    title: string,
    buildBody: (doc: PDFKit.PDFDocument) => Promise<void> | void,
  ): Promise<Buffer> {

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const chunks: Buffer[] = [];

    doc.on('data', (c: Buffer) => chunks.push(c));
    const done = new Promise<Buffer>((resolve) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));
    });

    // HEADER
    doc.fontSize(18).text(title, { align: 'center' }).moveDown();

    await buildBody(doc);

    doc.end();
    return done;
  }

  // ============================================================
  // 📄 REPORTE DE USUARIOS
  // ============================================================
  async reporteUsuariosPDF(): Promise<Buffer> {
    const usuarios = await this.usuariosService.findAllConRelaciones();

    return this.buildPdf('Reporte de Usuarios', (doc) => {
      doc.fontSize(10);

      usuarios.forEach((u) => {
        const roles = (u.roles ?? []).map((r) => r.nombre_rol).join(', ') || '—';
        const programas = (u.programas ?? []).map((p) => p.nombre).join(', ') || '—';

        doc.text(`#${u.id_usuario} - ${u.nombre} ${u.apellido} (${u.email})`);
        doc.text(`Estado: ${u.estado}`);
        doc.text(`Roles: ${roles}`);
        doc.text(`Programas: ${programas}`);
        doc.moveDown(0.7);
      });
    });
  }

  // ============================================================
  // 📄 REPORTE DE PROGRAMAS
  // ============================================================
  async reporteProgramasPDF(): Promise<Buffer> {
    const programas = await this.programasService.findAllInternal(); // MÉTODO ESPECIAL PARA REPORTES

    return this.buildPdf('Reporte de Programas', (doc) => {
      doc.fontSize(10);

      programas.forEach((p) => {
        doc.text(`#${p.id_programa} - ${p.nombre}`);
        if (p.descripcion) doc.text(`Descripción: ${p.descripcion}`);
        doc.text(`Tipo: ${p.tipo} · Frecuencia: ${p.frecuencia}`);
        doc.text(`Duración: ${p.duracion} min · Estado: ${p.estado}`);
        doc.moveDown(0.7);
      });
    });
  }

  // ============================================================
  // 📄 REPORTE DE PRESENTADORES
  // ============================================================
  async reportePresentadoresPDF(): Promise<Buffer> {
    const presentadores = await this.presentadoresService.findAllSimple();

    return this.buildPdf('Reporte de Presentadores', (doc) => {
      doc.fontSize(10);

      presentadores.forEach((p) => {
        doc.text(`#${p.id_presentador} - ${p.nombre}`);
        doc.text(`Tipo: ${p.tipo} · Estado: ${p.estado}`);
        doc.text(`Contacto: ${p.contacto ?? '—'}`);
        doc.moveDown(0.7);
      });
    });
  }

  // ============================================================
  // 📄 REPORTE DE INVITADOS
  // ============================================================
  async reporteInvitadosPDF(): Promise<Buffer> {
    const invitados = await this.invitadosService.findAllInternal();

    return this.buildPdf('Reporte de Invitados', (doc) => {
      doc.fontSize(10);

      invitados.forEach((i) => {
        doc.text(`#${i.id_invitado} - ${i.nombre_invitado}`);
        if (i.cargo) doc.text(`Cargo: ${i.cargo}`);
        if (i.tipo) doc.text(`Tipo: ${i.tipo}`);
        if (i.contacto) doc.text(`Contacto: ${i.contacto}`);
        doc.moveDown(0.7);
      });
    });
  }
}
