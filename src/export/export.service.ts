// src/export/export.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import PDFDocument from 'pdfkit';
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  TextRun,
} from 'docx';

@Injectable()
export class ExportService {
  constructor(private prisma: PrismaService) {}

  // -----------------------------
  // Util: cargar escaleta completa
  // -----------------------------
  private async getEscaleta(id_escaleta: number) {
    const escaleta = await this.prisma.escaleta.findUnique({
      where: { id_escaleta },
      include: {
        programa: true,
        segmentos: {
          orderBy: { orden: 'asc' },
        },
      },
    });

    if (!escaleta) {
      throw new NotFoundException('Escaleta no encontrada');
    }
    if (escaleta.estado !== 'Aceptada') {
      throw new BadRequestException(
        'Solo se pueden exportar escaletas en estado "Aceptada"',
      );
    }

    return escaleta;
  }

  // -----------------------------
  // Util: sumar minutos/segundos
  // -----------------------------
  private addSeconds(base: Date, seconds: number) {
    return new Date(base.getTime() + seconds * 1000);
  }

  private formatTime(d: Date) {
    const h = d.getHours().toString().padStart(2, '0');
    const m = d.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  }

  private formatDuration(seconds: number) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    if (min === 0) return `${sec} seg`;
    return `${min} min ${sec.toString().padStart(2, '0')} seg`;
  }

  // =============================================================================
  // PDF
  // =============================================================================
  async exportEscaletaPdf(id_escaleta: number): Promise<Buffer> {
    const escaleta = await this.getEscaleta(id_escaleta);

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    const done = new Promise<Buffer>((resolve) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));
    });

    // ---- Encabezado estilo TV ----
    doc
      .fontSize(14)
      .text('TELEVISIÓN UNIVERSITARIA - TVU', { align: 'center' });
    doc.moveDown(0.5);
    doc
      .fontSize(12)
      .text(
        `PROGRAMA: ${escaleta.programa?.nombre ?? ''}`,
        { align: 'left' },
      );
    doc.text(`ESCALETA: ${escaleta.nombre}`);
    doc.text(
      `FECHA: ${escaleta.fecha_emision.toISOString().substring(0, 10)}`,
    );
    doc.text(
      `HORARIO: ${this.formatTime(escaleta.hora_inicio)} - ${this.formatTime(
        escaleta.hora_fin,
      )}`,
    );
    doc.moveDown(1);

    // ---- Cabecera de tabla ----
    const startY = doc.y;
    const colItem = 40;
    const colHora = 80;
    const colActividad = 140;
    const colTema = 380;
    const colTiempo = 520;

    doc.fontSize(10).text('ITEM', colItem, startY);
    doc.text('HORA', colHora, startY);
    doc.text('ACTIVIDAD / NOTA', colActividad, startY);
    doc.text('TEMA / DETALLE', colTema, startY);
    doc.text('TIEMPO', colTiempo, startY);
    doc.moveDown(0.5);
    doc.moveTo(40, doc.y).lineTo(560, doc.y).stroke();

    // ---- Filas de segmentos ----
    let currentTime = new Date(escaleta.hora_inicio);
    doc.moveDown(0.4);

    escaleta.segmentos.forEach((seg, idx) => {
      const y = doc.y;

      const horaStr = this.formatTime(currentTime);
      const dur = seg.duracion ?? 0;

      const actividad = `${seg.titulo} (${seg.tipo_contenido})`;
      const tema = seg.descripcion ?? '';

      doc.text((idx + 1).toString(), colItem, y);
      doc.text(horaStr, colHora, y);
      doc.text(actividad, colActividad, y, { width: 220 });
      doc.text(tema, colTema, y, { width: 130 });
      doc.text(this.formatDuration(dur), colTiempo, y);

      doc.moveDown(0.7);

      // sumar duración al reloj
      currentTime = this.addSeconds(currentTime, dur);
    });

    doc.end();
    return done;
  }

  // =============================================================================
  // WORD (DOCX)
  // =============================================================================
  async exportEscaletaWord(id_escaleta: number): Promise<Buffer> {
    const escaleta = await this.getEscaleta(id_escaleta);

    // ---- Calcular horas de cada segmento ----
    let currentTime = new Date(escaleta.hora_inicio);
    const rows: TableRow[] = [];

    // Fila header
    rows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [this.boldParagraph('ITEM')],
          }),
          new TableCell({
            children: [this.boldParagraph('HORA')],
          }),
          new TableCell({
            children: [this.boldParagraph('ACTIVIDAD / NOTA')],
          }),
          new TableCell({
            children: [this.boldParagraph('TEMA / DETALLE')],
          }),
          new TableCell({
            children: [this.boldParagraph('TIEMPO')],
          }),
        ],
      }),
    );

    escaleta.segmentos.forEach((seg, idx) => {
      const horaStr = this.formatTime(currentTime);
      const dur = seg.duracion ?? 0;
      const actividad = `${seg.titulo} (${seg.tipo_contenido})`;
      const tema = seg.descripcion ?? '';

      rows.push(
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph(String(idx + 1))],
            }),
            new TableCell({
              children: [new Paragraph(horaStr)],
            }),
            new TableCell({
              children: [new Paragraph(actividad)],
            }),
            new TableCell({
              children: [new Paragraph(tema)],
            }),
            new TableCell({
              children: [new Paragraph(this.formatDuration(dur))],
            }),
          ],
        }),
      );

      currentTime = this.addSeconds(currentTime, dur);
    });

    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows,
    });

    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: 'TELEVISIÓN UNIVERSITARIA - TVU',
                  bold: true,
                  size: 28,
                }),
              ],
            }),
            new Paragraph({ text: '' }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Programa: ${escaleta.programa?.nombre ?? ''}`,
                  bold: true,
                }),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Escaleta: ${escaleta.nombre}`,
                  bold: true,
                }),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Fecha: ${escaleta.fecha_emision
                    .toISOString()
                    .substring(0, 10)}`,
                  bold: true,
                }),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Horario: ${this.formatTime(
                    escaleta.hora_inicio,
                  )} - ${this.formatTime(escaleta.hora_fin)}`,
                  bold: true,
                }),
              ],
            }),
            new Paragraph({ text: '' }),
            table,
          ],
        },
      ],
    });

    return Packer.toBuffer(doc);
  }

  private boldParagraph(text: string) {
    return new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text,
          bold: true,
        }),
      ],
    });
  }
}
