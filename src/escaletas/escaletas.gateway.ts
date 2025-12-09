import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { EscaletasService } from './escaletas.service';
import { SegmentosService } from 'src/segmentos/segmentos.service';
import { UpdateSegmentoDto } from 'src/segmentos/dto/update-segmento.dto';

// --------------------
// Tipos internos
// --------------------
type ConnectedUser = {
  id_usuario: number;
  nombre: string;
  roles: string[];
};

@WebSocketGateway({
  namespace: '/escaletas',
  cors: {
    origin: '*',
  },
})
export class EscaletasGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  // usuarios conectados por escaleta
  private escaletaUsers = new Map<number, Map<string, ConnectedUser>>();
  // locks por segmento
  private segmentoLocks = new Map<number, ConnectedUser>(); // id_segmento -> user

  constructor(
    private readonly jwtService: JwtService,
    private readonly escaletasService: EscaletasService,
    private readonly segmentosService: SegmentosService,
  ) {}

  // --------------------------------
  // CONNECTION / DISCONNECT
  // --------------------------------
  async handleConnection(client: Socket) {
    try {
      // token JWT en query: ws://.../escaletas?token=xxx&id_escaleta=12
      const token = client.handshake.query?.token as string;
      const id_escaleta = Number(client.handshake.query?.id_escaleta);

      if (!token || !id_escaleta || Number.isNaN(id_escaleta)) {
        client.disconnect();
        return;
      }

      const payload: any = this.jwtService.verify(token);
      const user: ConnectedUser = {
        id_usuario: payload.id_usuario,
        nombre: payload.nombre ?? payload.email ?? 'Usuario',
        roles: payload.roles ?? [],
      };

      // Verificar que realmente puede ver esa escaleta
      await this.escaletasService.findOne(id_escaleta, {
        id_usuario: user.id_usuario,
        roles: user.roles,
      });

      // Añadir al room
      client.join(this.getRoomName(id_escaleta));

      // Registrar en mapa
      if (!this.escaletaUsers.has(id_escaleta)) {
        this.escaletaUsers.set(id_escaleta, new Map());
      }
      this.escaletaUsers.get(id_escaleta)!.set(client.id, user);

      // Notificar a todos los usuarios conectados en esa escaleta
      this.emitUsersUpdate(id_escaleta);
    } catch (err) {
      console.error('[EscaletasGateway] Error al conectar cliente:', err);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    // remover usuario de todos los rooms y liberar locks
    for (const [id_escaleta, users] of this.escaletaUsers.entries()) {
      if (users.has(client.id)) {
        const user = users.get(client.id)!;
        users.delete(client.id);

        // liberar locks del usuario
        for (const [id_segmento, lockUser] of this.segmentoLocks.entries()) {
          if (lockUser.id_usuario === user.id_usuario) {
            this.segmentoLocks.delete(id_segmento);
            this.server
              .to(this.getRoomName(id_escaleta))
              .emit('segmento_unlocked', { id_segmento });
          }
        }

        this.emitUsersUpdate(id_escaleta);
      }
    }
  }

  private getRoomName(id_escaleta: number) {
    return `escaleta-${id_escaleta}`;
  }

  private emitUsersUpdate(id_escaleta: number) {
    const users = this.escaletaUsers.get(id_escaleta);
    if (!users) return;

    const list = Array.from(users.values()).map((u) => ({
      id_usuario: u.id_usuario,
      nombre: u.nombre,
      roles: u.roles,
    }));

    this.server.to(this.getRoomName(id_escaleta)).emit('usuarios_activos', {
      id_escaleta,
      usuarios: list,
    });
  }

  // --------------------------------
  // LOCK / UNLOCK SEGMENTO
  // --------------------------------

  @SubscribeMessage('lock_segmento')
  async onLockSegmento(
    @MessageBody() data: { id_escaleta: number; id_segmento: number },
    @ConnectedSocket() client: Socket,
  ) {
    const { id_escaleta, id_segmento } = data;
    const user = this.getUserByClient(id_escaleta, client.id);
    if (!user) return;

    const lockOwner = this.segmentoLocks.get(id_segmento);
    if (lockOwner && lockOwner.id_usuario !== user.id_usuario) {
      // ya está bloqueado por otro
      client.emit('lock_denied', {
        id_segmento,
        owner: {
          id_usuario: lockOwner.id_usuario,
          nombre: lockOwner.nombre,
        },
      });
      return;
    }

    this.segmentoLocks.set(id_segmento, user);

    this.server.to(this.getRoomName(id_escaleta)).emit('segmento_locked', {
      id_segmento,
      user: {
        id_usuario: user.id_usuario,
        nombre: user.nombre,
      },
    });
  }

  @SubscribeMessage('unlock_segmento')
  async onUnlockSegmento(
    @MessageBody() data: { id_escaleta: number; id_segmento: number },
    @ConnectedSocket() client: Socket,
  ) {
    const { id_escaleta, id_segmento } = data;
    const user = this.getUserByClient(id_escaleta, client.id);
    if (!user) return;

    const lockOwner = this.segmentoLocks.get(id_segmento);
    if (lockOwner && lockOwner.id_usuario === user.id_usuario) {
      this.segmentoLocks.delete(id_segmento);
      this.server.to(this.getRoomName(id_escaleta)).emit('segmento_unlocked', {
        id_segmento,
      });
    }
  }

  // --------------------------------
  // UPDATE SEGMENTO EN TIEMPO REAL
  // --------------------------------
  @SubscribeMessage('update_segmento')
  async onUpdateSegmento(
    @MessageBody()
    data: {
      id_escaleta: number;
      id_segmento: number;
      payload: UpdateSegmentoDto;
    },
    @ConnectedSocket() client: Socket,
  ) {
    const { id_escaleta, id_segmento, payload } = data;
    const user = this.getUserByClient(id_escaleta, client.id);
    if (!user) return;

    // verificar lock
    const lockOwner = this.segmentoLocks.get(id_segmento);
    if (!lockOwner || lockOwner.id_usuario !== user.id_usuario) {
      client.emit('update_denied', {
        id_segmento,
        reason: 'No posees el lock de este segmento',
      });
      return;
    }

    // llamar a SegmentosService para persistir
    const updated = await this.segmentosService.updateSegmento(
      id_segmento,
      payload,
      { id_usuario: user.id_usuario, roles: user.roles },
    );

    // recalcular duración total de la escaleta
    await this.escaletasService.recalcularDuracion(id_escaleta);

    // emitir a todos en el room
    this.server.to(this.getRoomName(id_escaleta)).emit('segmento_updated', {
      id_segmento,
      segmento: updated,
    });
  }

  // --------------------------------
  // HELPER: obtener usuario por socket
  // --------------------------------
  private getUserByClient(
    id_escaleta: number,
    clientId: string,
  ): ConnectedUser | null {
    const users = this.escaletaUsers.get(id_escaleta);
    if (!users) return null;
    return users.get(clientId) ?? null;
  }
}
