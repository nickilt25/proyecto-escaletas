export class ExportColumnDto {
  key: string;     // 'orden' | 'hora' | 'codigo' | 'audio' | 'descripcion' | 'generador' | 'duracion' | ...
  titulo: string;  // texto visible en la cabecera
  ancho: number;   // porcentaje aproximado (suma aprox 100)
}

export class ExportCustomDto {
  titulo?: string;      // opcional, título grande del documento
  subtitulo?: string;   // opcional, debajo del título
  columnas: ExportColumnDto[];
}