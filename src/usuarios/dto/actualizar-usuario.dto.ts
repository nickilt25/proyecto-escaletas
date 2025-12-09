import { IsEmail, IsOptional, IsString, IsEnum } from 'class-validator';

export class ActualizarUsuarioDto {
  @IsOptional() @IsString()
  nombre?: string;

  @IsOptional() @IsString()
  apellido?: string;

  @IsOptional() @IsEmail()
  email?: string;

  @IsOptional()
  @IsEnum(['activo', 'inactivo'])
  estado?: 'activo' | 'inactivo';

  @IsOptional() @IsString()
  password?: string;
}
