import { getJson, postJson, putJson, query } from "./api";
import { UsuarioCreateDto, UsuarioReadDto, UsuarioUpdateDto } from "../types";

// ---------------- UsuarioApiService ----------------
export const usuarioApi = {
  getAll(rol?: string | null) {
    return getJson<UsuarioReadDto[]>("api/usuarios" + query({ rol }));
  },
  getById(id: number) {
    return getJson<UsuarioReadDto>(`api/usuarios/${id}`);
  },
  crear(dto: UsuarioCreateDto) {
    return postJson<UsuarioReadDto>("api/usuarios", dto);
  },
  actualizar(id: number, dto: UsuarioUpdateDto) {
    return putJson(`api/usuarios/${id}`, dto);
  },
};
