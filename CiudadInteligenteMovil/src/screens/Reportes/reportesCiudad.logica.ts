// Lógica pura de los filtros del listado público de reportes.
import { FiltroReportes } from "../../types";

export const filtroInicial: FiltroReportes = {
  categoriaId: null,
  estado: null,
  prioridad: null,
  fechaDesde: null,
  fechaHasta: null,
  ordenarPor: "fecha",
  descendente: true,
  pagina: 1,
  tamanio: 10,
};

// "AAAA-MM-DD" válido (reemplaza al <input type="date"> de la web)
export function fechaValida(texto: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  // Se compara con la fecha local (no con toISOString, que es UTC y cambia el día según la zona horaria)
  const [a, m, dia] = texto.split("-").map(Number);
  const d = new Date(a, m - 1, dia);
  return d.getFullYear() === a && d.getMonth() === m - 1 && d.getDate() === dia;
}

// Devuelve el mensaje de error de las fechas, o null si están bien
export function errorDeFechas(desde: string, hasta: string): string | null {
  const d = desde.trim();
  const h = hasta.trim();
  if (d && !fechaValida(d)) return "La fecha 'Desde' tiene que tener el formato AAAA-MM-DD.";
  if (h && !fechaValida(h)) return "La fecha 'Hasta' tiene que tener el formato AAAA-MM-DD.";
  if (d && h && d > h) return "La fecha 'Desde' tiene que ser antes que 'Hasta'.";
  return null;
}
