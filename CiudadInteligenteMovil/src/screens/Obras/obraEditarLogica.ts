// Lógica pura del formulario de obra: valores iniciales, conversión y validación (mismas reglas que ObraDto de la web).
import { ObraDto } from "../../types";
import { EstadosObra } from "../../constants/catalogos";
import { esFechaValida, hoyMasMeses } from "../../components/admin/catalogos/comunes";

export type ErroresObra = Partial<Record<"nombre" | "estado" | "ubicacion" | "fechaInicio" | "finEstimado" | "responsable", string>>;

export function obraVacia(): ObraDto {
  return {
    id: 0,
    nombre: "",
    ubicacion: "",
    fechaInicio: hoyMasMeses(0),
    finEstimado: hoyMasMeses(1),
    responsable: "",
    estado: "Planificada",
    reportes: [],
  };
}

// De la API al formulario: las fechas se editan como yyyy-MM-dd
export function aFormulario(o: ObraDto): ObraDto {
  return { ...o, fechaInicio: o.fechaInicio?.substring(0, 10) ?? "", finEstimado: o.finEstimado?.substring(0, 10) ?? "" };
}

export function validarObra(obra: ObraDto): ErroresObra {
  const v: ErroresObra = {};
  if (!obra.nombre.trim()) v.nombre = "El nombre es obligatorio";
  else if (obra.nombre.length > 100) v.nombre = "Máximo 100 caracteres";
  if (!obra.estado) v.estado = "El estado es obligatorio";
  else if (!EstadosObra.includes(obra.estado)) v.estado = "Estado no válido";
  if (!obra.ubicacion.trim()) v.ubicacion = "La ubicación es obligatoria";
  else if (obra.ubicacion.length > 200) v.ubicacion = "Máximo 200 caracteres";
  if (!esFechaValida(obra.fechaInicio)) v.fechaInicio = "Ingresa una fecha válida con el formato AAAA-MM-DD";
  if (!esFechaValida(obra.finEstimado)) v.finEstimado = "Ingresa una fecha válida con el formato AAAA-MM-DD";
  if (!obra.responsable.trim()) v.responsable = "El responsable es obligatorio";
  else if (obra.responsable.length > 100) v.responsable = "Máximo 100 caracteres";
  return v;
}
