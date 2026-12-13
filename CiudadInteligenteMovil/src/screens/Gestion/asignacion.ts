// Lógica pura de la asignación de empleados y recursos a un reporte.
import { EstadosEnCurso } from "../../constants/catalogos";
import { ReporteReadDto, UsuarioReadDto } from "../../types";

// Solo reportes verificados (con prioridad) que aún no terminaron; también se puede sumar gente a uno en proceso.
// Asignar no cambia el estado: queda en el historial.
export function puedeAsignar(r: ReporteReadDto | null): boolean {
  return r != null && !!r.prioridad && !r.reportePrincipalId && EstadosEnCurso.includes(r.estado);
}

export function activosOrdenados(todos: UsuarioReadDto[]): UsuarioReadDto[] {
  return todos.filter((u) => u.activo).sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export function alternar(lista: number[], id: number, marcado: boolean): number[] {
  return marcado ? (lista.includes(id) ? lista : [...lista, id]) : lista.filter((x) => x !== id);
}

// Si el líder ya no está seleccionado, el líder pasa a ser el primero de la lista
export function liderTras(nueva: number[], liderId: number | null): number | null {
  return liderId == null || !nueva.includes(liderId) ? (nueva.length > 0 ? nueva[0] : null) : liderId;
}

export function validarAsignacion(empleadoIds: number[], liderId: number | null): string | null {
  if (empleadoIds.length === 0) return "Elige al menos un empleado.";
  if (liderId == null || !empleadoIds.includes(liderId)) return "Designa un líder entre los empleados elegidos.";
  return null;
}

export function mensajeConfirmacion(empleados: UsuarioReadDto[], liderId: number | null, nEmpleados: number, nRecursos: number): string {
  const lider = empleados.find((e) => e.id === liderId)?.nombre ?? "-";
  return `¿Asignar ${nEmpleados} empleado(s) con ${lider} como líder y ${nRecursos} recurso(s)? Los recursos pasan a En uso.`;
}
