import { IsString, IsOptional } from 'class-validator';

export class CreatePermisoDto {
  @IsString()
  nombre_permiso: string;

  @IsOptional()
  @IsString()
  descripcion?: string;
}
