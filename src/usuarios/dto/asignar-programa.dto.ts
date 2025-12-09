import { IsInt } from 'class-validator';

export class AsignarProgramaDto {
  @IsInt()
  id_programa: number;
}
