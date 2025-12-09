import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async sendMail(to: string, subject: string, html: string) {
    try {
      await this.transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to,
        subject,
        html,
      });
      return true;
    } catch (error) {
      console.error('Error enviando correo', error);
      throw new InternalServerErrorException('No se pudo enviar el email');
    }
  }

  async sendForgotPasswordEmail(email: string, token: string) {
    const link = `${process.env.FRONTEND_URL}/restablecer?token=${token}`;
    const html = `
      <h2>Recuperación de contraseña</h2>
      <p>Haz clic en el enlace para restablecer tu contraseña:</p>
      <a href="${link}">${link}</a>
      <br><br>
      <small>Si no solicitaste esto, ignora este mensaje.</small>
    `;

    return this.sendMail(email, 'Recuperación de contraseña', html);
  }
}
