import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateRoleDto {
  @IsNotEmpty()
  @IsString()
  nombre_rol: string;

  @IsOptional()
  @IsString()
  descripcion?: string;
}
