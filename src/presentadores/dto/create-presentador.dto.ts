import { IsOptional, IsString } from 'class-validator';

export class CreatePresentadorDto {
  @IsString()
  nombre: string;

  @IsString()
  tipo: string;

  @IsOptional()
  @IsString()
  estado?: string;

  @IsOptional()
  @IsString()
  contacto?: string;
}
