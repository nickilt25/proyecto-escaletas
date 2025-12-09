import {
  IsArray,
  ArrayNotEmpty,
  IsInt,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

// 👇 Clase interna para validar cada presentador del array
export class PresentadorAsignacionDto {
  @IsInt()
  id_presentador: number;

  @IsOptional()
  @IsString()
  rol_en_segmento?: string; // Ej: "Conduce", "Reporta", etc.
}

// 👇 Clase principal que agrupa el array
export class AssignPresentadoresDto {
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => PresentadorAsignacionDto)
  presentadores: PresentadorAsignacionDto[];
}
