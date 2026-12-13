// Lógica pura del informe de jornada (se puede testear sin pantalla).
import { AvanceCreateDto, ReporteReadDto } from "../../types";
import { EstadosEnCurso } from "../../constants/catalogos";
import { FotoLocal } from "../../services/api";

export const reemplazaDeParametro = (reemplaza?: string) =>
  reemplaza != null && reemplaza !== "" && !isNaN(Number(reemplaza)) ? Number(reemplaza) : null;

export type ResultadoCarga = { errorCarga: string | null; parche: Partial<AvanceCreateDto> };

// Si es una corrección, el formulario arranca con los datos del informe anterior.
// Si no, los recursos utilizados arrancan con los recursos asignados al reporte.
export function prepararInforme(reporte: ReporteReadDto, usuarioId: number, reemplaza: number | null): ResultadoCarga {
  if (!reporte.empleados.some((e) => e.empleadoId === usuarioId)) {
    return { errorCarga: "No estás asignado a este reporte.", parche: {} };
  }
  if (!EstadosEnCurso.includes(reporte.estado)) {
    return { errorCarga: `El reporte está ${reporte.estado.toLowerCase()}: ya no se cargan informes.`, parche: {} };
  }
  if (reemplaza != null) {
    const anterior = reporte.avances.find((a) => a.id === reemplaza && a.tipo === "Informe");
    if (!anterior || anterior.reemplazadoPorId != null || anterior.usuarioId !== usuarioId) {
      return { errorCarga: "Ese informe no existe, ya fue corregido o no es tuyo.", parche: {} };
    }
    return {
      errorCarga: null,
      parche: {
        tipo: "Informe",
        descripcion: anterior.descripcion ?? "",
        dificultades: anterior.dificultades ?? "",
        abordajeDificultades: anterior.abordajeDificultades ?? "",
        recursosUsados: anterior.recursosUsados ?? "",
        reemplazaAId: anterior.id,
      },
    };
  }
  if (reporte.recursos.length > 0) {
    return { errorCarga: null, parche: { recursosUsados: reporte.recursos.map((r) => r.nombre).join(", ") } };
  }
  return { errorCarga: null, parche: {} };
}

// Reglas del informe que se suman a las del formulario (validarAvance)
export function errorDeInforme(informe: AvanceCreateDto, fotos: FotoLocal[]): string | null {
  if (informe.dificultades.trim() && !informe.abordajeDificultades.trim()) {
    return "Cuenta cómo resolvieron (o van a resolver) las dificultades.";
  }
  if (fotos.length === 0) return "Adjunta al menos una foto del trabajo.";
  return null;
}
