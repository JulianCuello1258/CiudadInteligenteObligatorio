// Lógica pura del detalle de un reporte: qué es el usuario respecto del reporte y a dónde vuelve.
import { EstadosEnCurso } from "../../constants/catalogos";
import { esDuplicado, estaVerificado } from "../../components/detalle/GestionAdmin";
import { ReporteReadDto } from "../../types";

export type Relacion = { esAdministrador: boolean; esAutor: boolean; esDelEquipo: boolean; puedeAsignar: boolean };

export function relacionConReporte(
  reporte: ReporteReadDto | null,
  usuarioId: number | undefined,
  esAdministrador: boolean,
  esEmpleado: boolean,
): Relacion {
  // ¿El usuario logueado es quien hizo el reporte?
  const esAutor = !!reporte && reporte.autorId !== 0 && reporte.autorId === usuarioId;
  // ¿Es un empleado asignado a este reporte?
  const esDelEquipo = !!reporte && esEmpleado && reporte.empleados.some((e) => e.empleadoId === usuarioId);
  // Solo se asignan empleados a reportes verificados que aún no terminaron
  const puedeAsignar = !!reporte && estaVerificado(reporte) && !esDuplicado(reporte) && EstadosEnCurso.includes(reporte.estado);
  return { esAdministrador, esAutor, esDelEquipo, puedeAsignar };
}

// Cada rol vuelve a su propio listado
export function rutaVolver(r: Relacion) {
  if (r.esAdministrador) return "/gestion";
  if (r.esDelEquipo) return "/tareas";
  if (r.esAutor) return "/mis-reportes";
  return "/reportes";
}
