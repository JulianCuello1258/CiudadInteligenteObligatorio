// Filtro de la pantalla de gestión y su validación (lógica pura).
import { FiltroReportes, PaginaResultado } from "../../types";
import { errorFecha, fechaOVacio } from "../../components/admin/gestion/comunes";

// Las fechas se guardan como texto "AAAA-MM-DD" mientras se escriben
export type Filtro = Omit<FiltroReportes, "fechaDesde" | "fechaHasta"> & { fechaDesde: string; fechaHasta: string };

export const filtroInicial: Filtro = {
  categoriaId: null,
  estado: null,
  prioridad: null,
  fechaDesde: "",
  fechaHasta: "",
  ordenarPor: "fecha",
  descendente: true,
  pagina: 1,
  tamanio: 20,
};

export const paginaVacia: PaginaResultado = { items: [], total: 0, pagina: 1, tamanio: 20, totalPaginas: 0 };

export const aFiltroApi = (f: Filtro): FiltroReportes => ({ ...f, fechaDesde: fechaOVacio(f.fechaDesde), fechaHasta: fechaOVacio(f.fechaHasta) });

// Devuelve el mensaje de error de las fechas, o null si el filtro es válido
export function validarFiltro(f: Filtro): string | null {
  if (errorFecha(f.fechaDesde) || errorFecha(f.fechaHasta)) return "Revisa las fechas: usa el formato AAAA-MM-DD.";
  const desde = fechaOVacio(f.fechaDesde);
  const hasta = fechaOVacio(f.fechaHasta);
  if (desde && hasta && desde > hasta) return "La fecha 'Desde' tiene que ser antes que 'Hasta'.";
  return null;
}
