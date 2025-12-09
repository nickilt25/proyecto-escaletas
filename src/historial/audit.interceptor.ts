import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, catchError, tap } from 'rxjs';
import { HistorialService } from './historial.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly historialService: HistorialService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    // Datos del request
    const user = request.user; // viene del JWT
    const method = request.method;
    const url = request.url;
    const body = request.body ?? null;
    const params = request.params ?? {};

    return next.handle().pipe(
      tap(async (response) => {
        try {
          // No guardar historial si no hay usuario
          if (!user || !user.id_usuario) return;

          // Determinar módulo según URL
          const modulo = this.detectarModulo(url);

          // Determinar entidad afectada
          const entidad = this.detectarEntidad(url);

          // Determinar acción según método HTTP
          const accion = this.detectarAccion(method, url);

          // Detectar IDs para relaciones FK
          const id_escaleta = this.extraerId(params, 'escaleta', 'id_escaleta');
          const id_plantilla = this.extraerId(params, 'plantilla', 'id_plantilla');

          // Crear historial
          await this.historialService.createLog({
            modulo,
            entidad_afectada: entidad,
            accion,
            detalle: {
              body,
              response,
              params,
            },
            id_usuario: user.id_usuario,
            id_escaleta,
            id_plantilla,
          });
        } catch (err) {
          console.error('[AuditInterceptor] ERROR guardando historial');
          console.error(err);
        }
      }),
      catchError((err) => {
        console.error('[AuditInterceptor] Error en request:', err);
        throw err;
      }),
    );
  }

  // ------------------------------------------
  // 🔍 Detectar módulo por URL
  // ------------------------------------------
  detectarModulo(url: string) {
    if (url.includes('escaletas')) return 'Escaletas';
    if (url.includes('plantillas')) return 'Plantillas';
    if (url.includes('usuarios')) return 'Usuarios';
    if (url.includes('segmentos')) return 'Segmentos';
    return 'Sistema';
  }

  // ------------------------------------------
  // 🧩 Detectar entidad afectada
  // ------------------------------------------
  detectarEntidad(url: string) {
    if (url.includes('escaletas')) return 'escaleta';
    if (url.includes('plantillas')) return 'plantilla';
    if (url.includes('usuarios')) return 'usuario';
    if (url.includes('segmentos')) return 'segmento';
    return 'general';
  }

  // ------------------------------------------
  // ✏️ Determinar acción por método HTTP
  // ------------------------------------------
  detectarAccion(method: string, url: string) {
    if (url.includes('cambiar-estado')) return 'cambiar_estado';
    if (url.includes('exportar')) return 'exportar';

    switch (method) {
      case 'POST':
        return 'crear';
      case 'PUT':
      case 'PATCH':
        return 'editar';
      case 'DELETE':
        return 'eliminar';
      default:
        return 'accion';
    }
  }

  // ------------------------------------------
  // 🔑 Extraer IDs para FK sin romper nada
  // ------------------------------------------
  extraerId(params: any, nombre1: string, nombre2: string): number | null {
    if (!params) return null;

    // Posibles nombres de parámetro
    const claves = [
      nombre1,
      nombre2,
      `id`,
      `id_${nombre1}`,
      `id${nombre1}`,
      `id${nombre2}`,
    ];

    for (const k of claves) {
      if (params[k]) return Number(params[k]);
    }

    return null;
  }
}
