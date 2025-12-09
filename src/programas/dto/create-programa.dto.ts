import { IsString, IsInt } from 'class-validator';

export class CreateProgramaDto {
  @IsString()
  nombre: string;

  @IsString()
  descripcion: string;

  @IsString()
  tipo: string;

  @IsInt()
  duracion: number;

  @IsString()
  frecuencia: string; // diaria, semanal, mensual
}
