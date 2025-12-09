import { IsString } from 'class-validator';

export class CreateInvitadoDto {
  @IsString()
  nombre_invitado: string;

  @IsString()
  tipo: string; // virtual / presencial / telefónico

  @IsString()
  cargo: string;

  @IsString()
  contacto: string;
}
