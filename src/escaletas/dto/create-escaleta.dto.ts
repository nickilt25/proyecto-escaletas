import { IsInt, IsDateString, IsString, IsOptional } from 'class-validator';

export class CreateEscaletaDto {
  @IsString()
  nombre: string;

  @IsDateString()
  fecha_emision: string;

  @IsDateString()
  hora_inicio: string;

  @IsDateString()
  hora_fin: string;

  @IsOptional()
  @IsInt()
  id_plantilla?: number;

  @IsInt()
  id_programa: number;
}
