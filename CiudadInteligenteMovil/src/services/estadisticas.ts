import { getJson, query } from "./api";
import { EstadisticasDto } from "../types";

// ---------------- EstadisticaApiService ----------------
export const estadisticaApi = {
  // GET api/estadisticas?fechaDesde=2026-01-01&fechaHasta=2026-12-31 (fechas opcionales, yyyy-MM-dd)
  obtener(desde?: string | null, hasta?: string | null) {
    return getJson<EstadisticasDto>("api/estadisticas" + query({ fechaDesde: desde, fechaHasta: hasta }));
  },
};
