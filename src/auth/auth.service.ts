import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { EmailService } from 'src/email/email.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {}

  // -------------------------
  // LOGIN
  // -------------------------
  async validateUser(email: string, pass: string) {
    const user = await this.prisma.usuario.findUnique({
      where: { email },
      include: { roles: { include: { rol: true } } },
    });
    if (!user) throw new UnauthorizedException('Usuario o contraseña inválidos');

    const isMatch = await bcrypt.compare(pass, user.contraseña);
    if (!isMatch) throw new UnauthorizedException('Usuario o contraseña inválidos');

    return user;
  }

  async login(dto: LoginDto) {
    const user = await this.validateUser(dto.email, dto.password);
    const payload = {
      sub: user.id_usuario,
      email: user.email,
      roles: user.roles.map((r) => r.rol.nombre_rol),
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id_usuario: user.id_usuario,
        nombre: user.nombre,
        email: user.email,
        roles: user.roles.map((r) => r.rol.nombre_rol),
      },
    };
  }

  // -------------------------
  // FORGOT PASSWORD (SEGURO)
  // -------------------------
  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.usuario.findUnique({
      where: { email: dto.email },
    });

    // Respuesta SIEMPRE IGUAL (para no filtrar si el email existe o no)
    const genericResponse = {
      message:
        'Si el correo existe en el sistema, se enviarán instrucciones para restablecer la contraseña.',
    };

    if (!user) {
      // opcional: registrar intento en historial sin usuario
      await this.prisma.historial.create({
        data: {
          modulo: 'Auth',
          entidad_afectada: 'usuario',
          accion: 'forgot_password',
          detalle: { email: dto.email, existe: false },
          id_usuario: 1, // puedes usar ID del admin del sistema o un usuario "sistema"
        },
      });
      return genericResponse;
    }

    const token = await this.jwtService.signAsync(
      { id_usuario: user.id_usuario },
      { expiresIn: '1h' },
    );

    // invalida token anterior (porque sobreescribe reset_token)
    await this.prisma.usuario.update({
      where: { id_usuario: user.id_usuario },
      data: {
        reset_token: token,
        reset_token_expires: new Date(Date.now() + 3600 * 1000),
      },
    });

    await this.emailService.sendForgotPasswordEmail(user.email, token);

    await this.prisma.historial.create({
      data: {
        modulo: 'Auth',
        entidad_afectada: 'usuario',
        accion: 'forgot_password',
        detalle: { email: dto.email, existe: true },
        id_usuario: user.id_usuario,
      },
    });

    return genericResponse;
  }

  // -------------------------
  // RESET PASSWORD (SEGURO)
  // -------------------------
  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.prisma.usuario.findFirst({
      where: { reset_token: dto.token },
    });

    if (!user) throw new ForbiddenException('Token inválido');

    if (!user.reset_token_expires || user.reset_token_expires < new Date())
      throw new ForbiddenException('Token expirado');

    const hashed = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.usuario.update({
      where: { id_usuario: user.id_usuario },
      data: {
        contraseña: hashed,
        reset_token: null,            // ← token de un solo uso
        reset_token_expires: null,
      },
    });

    await this.prisma.historial.create({
      data: {
        modulo: 'Auth',
        entidad_afectada: 'usuario',
        accion: 'reset_password',
        detalle: { via: 'token' },
        id_usuario: user.id_usuario,
      },
    });

    return { message: 'Contraseña restablecida correctamente' };
  }

  // -------------------------
  // CHANGE PASSWORD
  // -------------------------
  async changePassword(userLogged: any, dto: ChangePasswordDto) {
    const user = await this.prisma.usuario.findUnique({
      where: { id_usuario: userLogged.id_usuario },
    });

    if (!user) throw new ForbiddenException('Usuario no encontrado');

    const valid = await bcrypt.compare(dto.currentPassword, user.contraseña);

    if (!valid) throw new ForbiddenException('Contraseña actual incorrecta');

    const hashed = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.usuario.update({
      where: { id_usuario: user.id_usuario },
      data: { contraseña: hashed },
    });

    await this.prisma.historial.create({
      data: {
        modulo: 'Auth',
        entidad_afectada: 'usuario',
        accion: 'change_password',
        detalle: { via: 'panel' },
        id_usuario: user.id_usuario,
      },
    });

    return { message: 'Contraseña cambiada correctamente' };
  }
}
