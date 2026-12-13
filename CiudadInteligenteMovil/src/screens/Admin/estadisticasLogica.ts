// Lógica pura de estadísticas: validación del rango de fechas y orden de promedios.
import { errorFecha, fechaOVacio } from "../../components/admin/gestion/comunes";
import { EstadisticasDto } from "../../types";

// Mensaje de error del rango, o null si es válido (las fechas vacías no filtran)
export function errorRango(desde: string, hasta: string): string | null {
  if (errorFecha(desde) || errorFecha(hasta)) return "Revisa las fechas: usa el formato AAAA-MM-DD.";
  const d = fechaOVacio(desde);
  const h = fechaOVacio(hasta);
  if (d && h && d > h) return "La fecha 'Desde' tiene que ser antes que 'Hasta'.";
  return null;
}

// Tiempo promedio por categoría, de mayor a menor
export function ordenarPromedios(promedios: EstadisticasDto["promedioPorCategoria"]) {
  return [...promedios].sort((a, b) => b.dias - a.dias);
}
