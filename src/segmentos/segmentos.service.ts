import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateSegmentoDto } from './dto/update-segmento.dto';

@Injectable()
export class SegmentosService {
  constructor(private prisma: PrismaService) {}

  // ✅ Crear segmento
  async addSegmento(id_escaleta: number, dto: UpdateSegmentoDto, user: any) {
    const escaleta = await this.prisma.escaleta.findUnique({ where: { id_escaleta } });
    if (!escaleta) throw new NotFoundException('Escaleta no encontrada');
    if (escaleta.estado === 'Aceptada')
      throw new ForbiddenException('No se puede editar una escaleta aceptada');

    const count = await this.prisma.segmento.count({ where: { id_escaleta } });

    const nuevo = await this.prisma.segmento.create({
      data: {
        id_escaleta,
        orden: count + 1,
        titulo: dto.titulo ?? `Segmento ${count + 1}`,
        tipo_contenido: dto.tipo_contenido ?? 'General',
        duracion: dto.duracion ?? 0,
        descripcion: dto.descripcion ?? null,     
        observaciones: dto.observaciones ?? '',   
      },
    });

    await this.recalcularDuracion(id_escaleta);
    return nuevo;
  }

    async updateSegmento(id_segmento: number, dto: UpdateSegmentoDto, user: any) {
    const segmento = await this.prisma.segmento.findUnique({ where: { id_segmento } });
    if (!segmento) throw new NotFoundException('Segmento no encontrado');

    const escaleta = await this.prisma.escaleta.findUnique({
        where: { id_escaleta: segmento.id_escaleta },
    });
    if (!escaleta) throw new NotFoundException('Escaleta no encontrada');
    if (escaleta.estado === 'Aceptada')
        throw new ForbiddenException('No se puede modificar una escaleta aceptada');

    const updated = await this.prisma.segmento.update({
        where: { id_segmento },
        data: dto,
    });

    await this.recalcularDuracion(segmento.id_escaleta);
    return updated;
    }

    async deleteSegmento(id_segmento: number, user: any) {
    const segmento = await this.prisma.segmento.findUnique({ where: { id_segmento } });
    if (!segmento) throw new NotFoundException('Segmento no encontrado');

    const escaleta = await this.prisma.escaleta.findUnique({
        where: { id_escaleta: segmento.id_escaleta },
    });
    if (!escaleta) throw new NotFoundException('Escaleta no encontrada');
    if (escaleta.estado === 'Aceptada')
        throw new ForbiddenException('No se puede eliminar segmento de una escaleta aceptada');

    await this.prisma.segmento.delete({ where: { id_segmento } });
    await this.recalcularDuracion(segmento.id_escaleta);
    return { message: 'Segmento eliminado correctamente' };
    }

  // ✅ Recalcular duración total
  private async recalcularDuracion(id_escaleta: number) {
    const segmentos = await this.prisma.segmento.findMany({ where: { id_escaleta } });
    const total = segmentos.reduce((acc, seg) => acc + (seg.duracion ?? 0), 0);
    await this.prisma.escaleta.update({
      where: { id_escaleta },
      data: { duracion_total: total },
    });
  }
}
