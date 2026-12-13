// Validaciones de los formularios del empleado: las mismas DataAnnotations de la web
// (DTOs/AvanceCreateDto.cs y DTOs/SolucionDto en VerificacionDto.cs), con los mismos mensajes.
import { AvanceCreateDto, SolucionDto } from "../../types";

export type ErroresAvance = Partial<Record<"descripcion" | "dificultades" | "abordajeDificultades" | "recursosUsados", string>>;

// [Required] + [StringLength(2000, MinimumLength = 5)] en Descripcion, y largos máximos en el resto
export function validarAvance(a: AvanceCreateDto): ErroresAvance {
  const errores: ErroresAvance = {};
  const descripcion = a.descripcion ?? "";
  if (!descripcion.trim()) errores.descripcion = "Describe el trabajo realizado";
  else if (descripcion.length < 5 || descripcion.length > 2000)
    errores.descripcion = "La descripción debe tener entre 5 y 2000 caracteres";
  if ((a.dificultades ?? "").length > 2000) errores.dificultades = "Máximo 2000 caracteres";
  if ((a.abordajeDificultades ?? "").length > 2000) errores.abordajeDificultades = "Máximo 2000 caracteres";
  if ((a.recursosUsados ?? "").length > 1000) errores.recursosUsados = "Máximo 1000 caracteres";
  return errores;
}

export type ErroresSolucion = Partial<Record<"resultadoEsperado" | "comentario", string>>;

// [Required] en ResultadoEsperado y [StringLength(1000)] en Comentario
export function validarSolucion(s: SolucionDto): ErroresSolucion {
  const errores: ErroresSolucion = {};
  if (s.resultadoEsperado == null) errores.resultadoEsperado = "Indica si el resultado fue el esperado";
  if ((s.comentario ?? "").length > 1000) errores.comentario = "Máximo 1000 caracteres";
  return errores;
}

export const hayErrores = (e: object) => Object.keys(e).length > 0;

// Avance vacío (igual que new AvanceCreateDto() de la web)
export const avanceVacio = (tipo: "Avance" | "Informe" = "Avance"): AvanceCreateDto => ({
  tipo,
  descripcion: "",
  dificultades: "",
  abordajeDificultades: "",
  recursosUsados: "",
  reemplazaAId: null,
});
