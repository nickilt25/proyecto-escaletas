import { IsInt } from 'class-validator';

export class AsignarRolDto {
  @IsInt()
  id_rol: number;
}
