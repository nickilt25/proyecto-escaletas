import { IsString, IsOptional, IsBoolean, IsInt, IsArray, ArrayMinSize, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class SeccionDto {
  @IsString() seccion: string;
  @IsInt() duracion: number; // segundos
  @IsOptional() @IsString() tipo?: string;
}

export class CreatePlantillaDto {
  @IsString() nombre: string;
  @IsOptional() @IsString() descripcion?: string;
  @IsOptional() @IsBoolean() es_global?: boolean;
  @IsOptional() @IsInt() id_programa?: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SeccionDto)
  estructura: SeccionDto[];
}
