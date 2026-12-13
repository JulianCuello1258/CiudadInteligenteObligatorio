// Lógica pura de la pantalla de una tarea (se puede testear sin pantalla).
import { AvanceReadDto, ReporteReadDto } from "../../types";
import { EstadosEnCurso } from "../../constants/catalogos";
import { ApiError } from "../../services/api";

export const textoError = (e: unknown) => (e instanceof Error ? e.message : "Ocurrió un error. Intenta de nuevo.");

export const sinConexion = (e: unknown) => e instanceof ApiError && e.codigo === 0;

export function permisosEnTarea(reporte: ReporteReadDto | null, usuarioId: number) {
  return {
    // Solo puede modificar el reporte si está asignado
    estaAsignado: !!reporte && reporte.empleados.some((e) => e.empleadoId === usuarioId),
    // El líder es el único empleado que puede marcar el reporte como solucionado
    esLider: !!reporte && reporte.empleados.some((e) => e.empleadoId === usuarioId && e.esLider),
    enCurso: !!reporte && EstadosEnCurso.includes(reporte.estado),
  };
}

// Mientras el reporte no esté terminado, el autor de un informe vigente puede cargar una versión corregida
export function puedeCorregirInforme(item: AvanceReadDto, usuarioId: number, estaAsignado: boolean, enCurso: boolean) {
  return estaAsignado && enCurso && item.tipo === "Informe" && item.reemplazadoPorId == null && item.usuarioId === usuarioId;
}

export function ordenarAvances(reporte: ReporteReadDto | null): AvanceReadDto[] {
  if (!reporte) return [];
  return [...reporte.avances].sort((a, b) => new Date(a.fechaRegistro).getTime() - new Date(b.fechaRegistro).getTime());
}

// Link a OpenStreetMap con un marcador en la ubicación del reporte
export function urlMapa(latitud: number, longitud: number) {
  const lat = String(latitud);
  const lng = String(longitud);
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`;
}
