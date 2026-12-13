// Lógica pura del formulario de recurso: valores iniciales y validación (mismas reglas que RecursoDto de la web).
import { RecursoDto } from "../../types";
import { EstadosRecurso, TiposRecurso } from "../../constants/catalogos";

export type ErroresRecurso = Partial<Record<"nombre" | "tipo" | "estado" | "descripcion", string>>;

export function recursoVacio(): RecursoDto {
  return { id: 0, nombre: "", tipo: "", estado: "Disponible", descripcion: "", reporteId: null };
}

export function validarRecurso(recurso: RecursoDto): ErroresRecurso {
  const v: ErroresRecurso = {};
  if (!recurso.nombre.trim()) v.nombre = "El nombre es obligatorio";
  else if (recurso.nombre.length > 100) v.nombre = "Máximo 100 caracteres";
  if (!recurso.tipo) v.tipo = "El tipo es obligatorio";
  else if (!TiposRecurso.includes(recurso.tipo)) v.tipo = "Tipo no válido";
  if (!recurso.estado) v.estado = "El estado es obligatorio";
  else if (!EstadosRecurso.includes(recurso.estado)) v.estado = "Estado no válido";
  if ((recurso.descripcion ?? "").length > 500) v.descripcion = "Máximo 500 caracteres";
  return v;
}
