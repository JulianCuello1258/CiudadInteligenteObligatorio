// Validaciones de los formularios del empleado: las mismas DataAnnotations de la web
// (DTOs/AvanceCreateDto.cs y DTOs/SolucionDto en VerificacionDto.cs), con los mismos mensajes.
import { AvanceCreateDto, SolucionDto } from "../../types";
import { MaxTextoCorto, MaxTextoLargo } from "../../constants/largos";

export type ErroresAvance = Partial<Record<"descripcion" | "dificultades" | "abordajeDificultades" | "recursosUsados", string>>;

// [Required] + [StringLength(2000, MinimumLength = 5)] en Descripcion, y largos máximos en el resto
export function validarAvance(a: AvanceCreateDto): ErroresAvance {
  const errores: ErroresAvance = {};
  const descripcion = a.descripcion ?? "";
  if (!descripcion.trim()) errores.descripcion = "Describe el trabajo realizado";
  else if (descripcion.length < 5 || descripcion.length > MaxTextoLargo)
    errores.descripcion = `La descripción debe tener entre 5 y ${MaxTextoLargo} caracteres`;
  if ((a.dificultades ?? "").length > MaxTextoLargo) errores.dificultades = `Máximo ${MaxTextoLargo} caracteres`;
  if ((a.abordajeDificultades ?? "").length > MaxTextoLargo) errores.abordajeDificultades = `Máximo ${MaxTextoLargo} caracteres`;
  if ((a.recursosUsados ?? "").length > MaxTextoCorto) errores.recursosUsados = `Máximo ${MaxTextoCorto} caracteres`;
  return errores;
}

export type ErroresSolucion = Partial<Record<"resultadoEsperado" | "comentario", string>>;

// [Required] en ResultadoEsperado y [StringLength(1000)] en Comentario
export function validarSolucion(s: SolucionDto): ErroresSolucion {
  const errores: ErroresSolucion = {};
  if (s.resultadoEsperado == null) errores.resultadoEsperado = "Indica si el resultado fue el esperado";
  if ((s.comentario ?? "").length > MaxTextoCorto) errores.comentario = `Máximo ${MaxTextoCorto} caracteres`;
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
