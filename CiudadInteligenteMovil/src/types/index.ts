// Tipos de la app: son los mismos DTOs que usa la web (CiudadInteligenteObligatorio/DTOs y Models),
// con los nombres en camelCase porque así los serializa la API en JSON.
// Las fechas llegan como string ISO.

// ---------- Autenticación ----------
export type LoginRespuesta = {
  requiereCodigo: boolean;
  accessToken: string;
  expiresAtUtc: string;
  nombre: string;
  rol: string;
};

export type Rol = "Ciudadano" | "Empleado" | "Administrador";

// ---------- Catálogo ----------
export type TipoProblema = { id: number; nombre: string };
export type Categoria = { id: number; nombre: string; tipos: TipoProblema[] };

// ---------- Reportes ----------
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

// ---------- Reparación ----------
export type AsignacionCreateDto = { empleadoIds: number[]; liderId: number | null; recursoIds: number[] };

export type AvanceCreateDto = {
  tipo: string; // "Avance" | "Informe"
  descripcion: string;
  dificultades: string;
  abordajeDificultades: string;
  recursosUsados: string;
  reemplazaAId?: number | null;
};

// ---------- Administración ----------
export type ObraDto = {
  id: number;
  nombre: string;
  ubicacion: string;
  fechaInicio: string; // yyyy-MM-dd
  finEstimado: string; // yyyy-MM-dd
  responsable: string;
  estado: string;
  reportes: ReporteReadDto[];
};

export type RecursoDto = {
  id: number;
  nombre: string;
  tipo: string;
  estado: string;
  descripcion: string;
  reporteId?: number | null;
};

export type UsuarioReadDto = {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  area: string;
  cargo: string;
  activo: boolean;
  fechaRegistro: string;
};

export type UsuarioCreateDto = {
  nombre: string;
  email: string;
  password: string;
  rol: string;
  area: string;
  cargo: string;
};

export type UsuarioUpdateDto = { nombre: string; rol: string; area: string; cargo: string; activo: boolean };

export type DatoEstadisticoDto = { nombre: string; cantidad: number };
export type DatoPromedioDto = { nombre: string; dias: number };

export type EstadisticasDto = {
  totalReportes: number;
  pendientes: number;
  enCurso: number;
  solucionados: number;
  rechazados: number;
  obrasActivas: number;
  recursosEnUso: number;
  empleadosDisponibles: number;
  promedioDiasResolucion: number;
  porCategoria: DatoEstadisticoDto[];
  porEstado: DatoEstadisticoDto[];
  porPrioridad: DatoEstadisticoDto[];
  promedioPorCategoria: DatoPromedioDto[];
};

export type RegistroAuditoriaReadDto = {
  id: number;
  usuario: string;
  cosa: string;
  cosaId: number;
  accion: string;
  valorAnterior: string;
  valorNuevo: string;
  fechaRegistro: string;
};

export type PaginaAuditoria = {
  items: RegistroAuditoriaReadDto[];
  total: number;
  pagina: number;
  tamanio: number;
  totalPaginas: number;
};
