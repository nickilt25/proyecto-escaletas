import { IsString } from 'class-validator';

export class CambiarEstadoDto {
  @IsString()
  estado: 'Borrador' | 'Revisión' | 'Aceptada';
}
