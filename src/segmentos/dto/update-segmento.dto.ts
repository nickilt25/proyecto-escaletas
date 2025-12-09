import { IsInt, IsOptional, IsString } from 'class-validator';

export class UpdateSegmentoDto {
  @IsOptional()
  @IsString()
  titulo?: string;

  @IsOptional()
  @IsString()
  tipo_contenido?: string;

  @IsOptional()
  @IsInt()
  duracion?: number;

  @IsOptional()
  @IsString()
  descripcion?: string;      // ✅ nuevo

  @IsOptional()
  @IsString()
  observaciones?: string;
}
