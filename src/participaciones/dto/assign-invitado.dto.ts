import { IsInt, IsString, IsDateString } from 'class-validator';

export class AssignInvitadoDto {
  @IsInt()
  id_invitado: number;

  @IsDateString()
  fecha_entrevista: string; // ISO

  @IsString()
  tema: string;
}
