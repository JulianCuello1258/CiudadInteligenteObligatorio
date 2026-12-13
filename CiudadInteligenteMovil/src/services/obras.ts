import { getJson, postJson, postSinRespuesta, putJson } from "./api";
import { ObraDto } from "../types";

// ---------------- ObraApiService ----------------
export const obraApi = {
  getAll() {
    return getJson<ObraDto[]>("api/obras");
  },
  // trae también los reportes vinculados
  getById(id: number) {
    return getJson<ObraDto>(`api/obras/${id}`);
  },
  crear(dto: ObraDto) {
    return postJson<ObraDto>("api/obras", dto);
  },
  actualizar(id: number, dto: ObraDto) {
    return putJson(`api/obras/${id}`, dto);
  },
  // POST api/obras/{obraId}/reportes/{reporteId} (sin body)
  vincularReporte(obraId: number, reporteId: number) {
    return postSinRespuesta(`api/obras/${obraId}/reportes/${reporteId}`);
  },
};
