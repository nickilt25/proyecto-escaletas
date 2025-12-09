import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface HistorialQuery {
  page: number;
  pageSize: number;
}

@Injectable()
export class HistorialService {
  constructor(private prisma: PrismaService) {}

  // =====================================================
  //   LISTAR HISTORIAL GENERAL (Paginado)
  //   GET /historial?page=1&pageSize=20
  // =====================================================
  async findAll(query: HistorialQuery) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;

    const [items, total] = await Promise.all([
      this.prisma.historial.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { fecha: 'desc' },
        include: {
          usuario: true,
          escaleta: true,
          plantilla: true,
        },
      }),
      this.prisma.historial.count(),
    ]);

    return {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      items,
    };
  }

  // =====================================================
  //   HISTORIAL DE UNA ESCALETA
  //   GET /historial/escaleta/:id
  // =====================================================
  async findByEscaleta(id_escaleta: number) {
    return this.prisma.historial.findMany({
      where: { id_escaleta },
      orderBy: { fecha: 'desc' },
      include: {
        usuario: true,
      },
    });
  }

  // =====================================================
  //   HISTORIAL DE UNA PLANTILLA
  //   GET /historial/plantilla/:id
  // =====================================================
  async findByPlantilla(id_plantilla: number) {
    return this.prisma.historial.findMany({
      where: { id_plantilla },
      orderBy: { fecha: 'desc' },
      include: {
        usuario: true,
      },
    });
  }

  // =====================================================
  //   CREAR REGISTRO (se llama desde AuditInterceptor y Servicios)
  // =====================================================
  async createLog(data: {
    modulo: string;
    entidad_afectada: string;
    accion: string;
    detalle: any;
    id_usuario: number;
    id_escaleta?: number | null;
    id_plantilla?: number | null;
  }) {
    return this.prisma.historial.create({
      data: {
        modulo: data.modulo,
        entidad_afectada: data.entidad_afectada,
        accion: data.accion,
        detalle: data.detalle,
        id_usuario: data.id_usuario,
        id_escaleta: data.id_escaleta ?? null,
        id_plantilla: data.id_plantilla ?? null,
      },
    });
  }
}
