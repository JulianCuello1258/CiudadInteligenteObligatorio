import { ApiError, postJson, postSinRespuesta } from "./api";
import { LoginRespuesta } from "../types";

// ---------------- AutenticacionApiService ----------------
export const authApi = {
  // POST api/auth/login. Devuelve null si el email o la contraseña son incorrectos (401).
  // Si es Administrador, la respuesta viene con requiereCodigo = true y sin token.
  async login(email: string, password: string): Promise<LoginRespuesta | null> {
    try {
      return await postJson<LoginRespuesta>("api/auth/login", { email, password });
    } catch (e) {
      if (e instanceof ApiError && e.codigo === 401) return null;
      throw e;
    }
  },
  // POST api/auth/register. Devuelve false si el email ya está registrado (409).
  async registrar(nombre: string, email: string, password: string): Promise<boolean> {
    try {
      await postSinRespuesta("api/auth/register", { nombre, email, password });
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.codigo === 409) return false;
      throw e;
    }
  },
  // POST api/auth/verificar. Segundo paso del login del administrador.
  // Devuelve null si el código es incorrecto o venció (400/401).
  async verificarCodigo(email: string, codigo: string): Promise<LoginRespuesta | null> {
    try {
      return await postJson<LoginRespuesta>("api/auth/verificar", { email, codigo });
    } catch (e) {
      if (e instanceof ApiError && (e.codigo === 400 || e.codigo === 401)) return null;
      throw e;
    }
  },
};
