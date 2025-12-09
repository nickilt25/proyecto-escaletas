import { PartialType } from '@nestjs/mapped-types';
import { CreateEscaletaDto } from './create-escaleta.dto';

export class UpdateEscaletaDto extends PartialType(CreateEscaletaDto) {}
