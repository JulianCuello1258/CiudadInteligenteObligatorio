// Tipos de la app: mismos DTOs que usa la web, en camelCase (así los serializa la API). Las fechas llegan como string ISO.
import { ReporteReadDto } from "./reporteLectura";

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
