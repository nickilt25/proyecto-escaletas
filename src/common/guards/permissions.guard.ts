import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector, private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredPermissions) return true;

    const { user } = context.switchToHttp().getRequest();
    const userId = user?.id_usuario;
    if (!userId) return false;

    // Buscar permisos del usuario directo y por roles
    const usuarioPermisos = await this.prisma.usuarioPermiso.findMany({
      where: { id_usuario: userId, tipo: 'asignado' },
      include: { permiso: true },
    });
    const roles = await this.prisma.usuarioRol.findMany({
      where: { id_usuario: userId },
      include: { rol: { include: { permisos: { include: { permiso: true } } } } },
    });

    const permisosUsuario = new Set([
      ...usuarioPermisos.map((p) => p.permiso.nombre_permiso),
      ...roles.flatMap((r) => r.rol.permisos.map((rp) => rp.permiso.nombre_permiso)),
    ]);

    return requiredPermissions.every((perm) => permisosUsuario.has(perm));
  }
}
