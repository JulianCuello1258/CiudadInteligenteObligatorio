// Tipos de la app: mismos DTOs que usa la web, en camelCase (así los serializa la API). Las fechas llegan como string ISO.

export type ReporteCreateDto = {
  categoriaId: number;
  tipoProblemaId: number;
  descripcion: string;
  direccion: string;
  latitud: number | null;
  longitud: number | null;
  razon: string;
};

// Filtros de la búsqueda (query string de api/reportes/buscar)
export type FiltroReportes = {
  categoriaId?: number | null;
  estado?: string | null;
  prioridad?: string | null;
  fechaDesde?: string | null; // yyyy-MM-dd
  fechaHasta?: string | null; // yyyy-MM-dd
  autorId?: number | null;
  empleadoId?: number | null;
  ordenarPor?: string; // "fecha" | "estado" | "categoria"
  descendente?: boolean;
  pagina?: number;
  tamanio?: number;
};

export type SugerenciaReporteDto = {
  categoriaId?: number | null;
  tipoProblemaId?: number | null;
  descripcion?: string | null;
  prioridad?: string | null;
};

export type VerificacionDto = { categoriaId: number; tipoProblemaId: number; prioridad: string };
export type RespuestaCreateDto = { mensaje: string };
export type CambioEstadoDto = { estado: string; motivo: string };
export type SolucionDto = { resultadoEsperado: boolean | null; comentario: string };
export type ConfirmacionSolucionDto = { solucionado: boolean; motivo: string };
export type MarcarDuplicadoDto = { reportePrincipalId: number };
