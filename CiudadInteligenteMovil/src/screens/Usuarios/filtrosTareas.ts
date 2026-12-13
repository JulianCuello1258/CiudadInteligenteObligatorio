// Lógica pura de la ficha de un empleado: tareas en curso y finalizadas.
import { EstadosEnCurso, Solucionado } from "../../constants/catalogos";
import { ReporteReadDto } from "../../types";

// En curso = Reportado o En proceso, y el empleado sigue asignado.
export function tareasEnCurso(tareas: ReporteReadDto[], usuarioId: number): ReporteReadDto[] {
  return tareas.filter((t) => EstadosEnCurso.includes(t.estado) && t.empleados.some((e) => e.empleadoId === usuarioId));
}

// Finalizadas = solucionadas, de la más reciente a la más antigua.
export function tareasFinalizadas(tareas: ReporteReadDto[]): ReporteReadDto[] {
  const tiempo = (r: ReporteReadDto) => (r.fechaSolucion ? new Date(r.fechaSolucion).getTime() : 0);
  return tareas.filter((t) => t.estado === Solucionado).sort((a, b) => tiempo(b) - tiempo(a));
}

export function textoResultado(r: ReporteReadDto): string {
  return r.resultadoEsperado == null ? "-" : r.resultadoEsperado ? "El esperado" : "No fue el esperado";
}
