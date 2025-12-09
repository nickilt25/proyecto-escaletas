import { IsInt } from 'class-validator';

export class AsignarPermisoDto {
  @IsInt()
  id_permiso: number;
}
