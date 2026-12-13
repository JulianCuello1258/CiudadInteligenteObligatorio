// Tipos de la app: mismos DTOs que usa la web, en camelCase (así los serializa la API). Las fechas llegan como string ISO.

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
