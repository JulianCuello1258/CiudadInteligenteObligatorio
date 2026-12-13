import { getJson, query } from "./api";
import { PaginaAuditoria } from "../types";

// ---------------- AuditoriaApiService ----------------
export const auditoriaApi = {
  // GET api/auditoria?pagina=1&tamanio=20&cosa=Obra&cosaId=3
  buscar(pagina: number, tamanio: number, cosa?: string | null, cosaId?: number | null) {
    return getJson<PaginaAuditoria>("api/auditoria" + query({ pagina, tamanio, cosa, cosaId }));
  },
};
