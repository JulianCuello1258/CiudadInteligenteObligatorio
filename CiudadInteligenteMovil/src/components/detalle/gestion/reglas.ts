import { ReporteReadDto } from "../../../types";
import { Prioridades, Reportado } from "../../../constants/catalogos";

// Verificar no cambia el estado: un reporte está verificado cuando ya tiene prioridad
export const estaVerificado = (r: ReporteReadDto) => !!r.prioridad;
export const esDuplicado = (r: ReporteReadDto) => r.reportePrincipalId != null;
export const sinVerificar = (r: ReporteReadDto) => r.estado === Reportado && !estaVerificado(r) && !esDuplicado(r);

export function validarVerificacion(categoriaId: number, tipoProblemaId: number, prioridad: string) {
  const e: Record<string, string> = {};
  if (!categoriaId || categoriaId < 1) e.categoria = "Elige la categoría";
  if (!tipoProblemaId || tipoProblemaId < 1) e.tipo = "Elige el tipo de problema";
  if (!prioridad) e.prioridad = "Elige la prioridad";
  else if (!Prioridades.includes(prioridad)) e.prioridad = "La prioridad debe ser Alta, Media o Baja";
  return e;
}
