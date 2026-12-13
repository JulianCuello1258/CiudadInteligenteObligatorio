// Tipos de la app: mismos DTOs que usa la web, en camelCase (así los serializa la API). Las fechas llegan como string ISO.

export type FotoDto = {
  id: number;
  url: string;
  verificada: boolean;
  autor: string;
  fechaRegistro: string;
  latitud?: number | null;
  longitud?: number | null;
};

export type HistorialReporteReadDto = {
  tipo: string;
  estadoAnterior: string;
  estadoNuevo: string;
  descripcion: string;
  usuario: string;
  fechaRegistro: string;
};

export type RespuestaReadDto = { id: number; mensaje: string; usuario: string; fechaRegistro: string };

export type EmpleadoAsignadoDto = { empleadoId: number; nombre: string; esLider: boolean };
export type RecursoAsignadoDto = { recursoId: number; nombre: string; tipo: string };

export type AvanceReadDto = {
  id: number;
  tipo: string; // "Avance" | "Informe"
  descripcion: string;
  dificultades: string;
  abordajeDificultades: string;
  recursosUsados: string;
  usuarioId: number;
  usuario: string;
  fechaRegistro: string;
  fotos: FotoDto[];
  version: number;
  reemplazaAId?: number | null;
  reemplazadoPorId?: number | null;
};

export type ReporteReadDto = {
  id: number;
  categoriaId: number;
  categoria: string;
  tipoProblemaId: number;
  tipoProblema: string;
  descripcion: string;
  direccion: string;
  latitud?: number | null;
  longitud?: number | null;
  razon: string;
  prioridad: string;
  estado: string;
  reabierto: boolean;
  motivoRechazo: string;
  autor: string;
  autorId: number;
  fechaRegistro: string;
  fechaSolucion?: string | null;
  resultadoEsperado?: boolean | null;
  fotos: FotoDto[];
  historial: HistorialReporteReadDto[];
  respuestas: RespuestaReadDto[];
  obraId?: number | null;
  obra?: string | null;
  empleados: EmpleadoAsignadoDto[];
  recursos: RecursoAsignadoDto[];
  avances: AvanceReadDto[];
  reportePrincipalId?: number | null;
  duplicados: number[];
};

export type PaginaResultado = {
  items: ReporteReadDto[];
  total: number;
  pagina: number;
  tamanio: number;
  totalPaginas: number;
};
