import { getJson, postJson, putJson, query } from "./api";
import { RecursoDto } from "../types";

// ---------------- RecursoApiService ----------------
export const recursoApi = {
  getAll(estado?: string | null) {
    return getJson<RecursoDto[]>("api/recursos" + query({ estado }));
  },
  getById(id: number) {
    return getJson<RecursoDto>(`api/recursos/${id}`);
  },
  crear(dto: RecursoDto) {
    return postJson<RecursoDto>("api/recursos", dto);
  },
  actualizar(id: number, dto: RecursoDto) {
    return putJson(`api/recursos/${id}`, dto);
  },
};
