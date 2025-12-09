import { IsInt, IsOptional } from 'class-validator';

export class CopyPlantillaDto {
  @IsOptional()
  id_programa?: number;
  @IsOptional()
  @IsInt()
  creado_por?: number;
}
