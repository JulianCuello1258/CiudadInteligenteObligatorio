// Pedidos HTTP a la API. Es el equivalente a ApiBase.cs de la web:
//  1) manda el token (Authorization: Bearer ...) si hay sesión
//  2) revisa la respuesta y convierte los errores en ApiError con un mensaje entendible
//  3) lee el JSON de la respuesta
// Patrón tomado de SIGMA_Integral (clase 14): fetch + AbortController + URL de la API configurable.
import { avisarCopia, guardarCopia, leerCopia } from "./copiaLocal";
import { getApiUrl } from "../config/api";
import { ApiError, verificar } from "./apiError";
import { getToken, notificarSesionVencida } from "./sesionApi";

async function pedir(ruta: string, init: RequestInit = {}): Promise<Response> {
  // Sin dirección configurada se avisa eso, no el mensaje genérico de conexión
  const base = await getApiUrl().catch((e: Error) => {
    throw new ApiError(0, e.message);
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    const r = await fetch(base + "/" + ruta.replace(/^\//, ""), {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        ...(init.headers as Record<string, string> | undefined),
      },
    });
    if (r.status === 401 && getToken()) notificarSesionVencida();
    await verificar(r);
    return r;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(
      0,
      "No se pudo conectar con la API. Revisa que esté corriendo y que la URL (pantalla Cuenta) sea la IP de tu PC.",
    );
  } finally {
    clearTimeout(timeout);
  }
}

async function leer<T>(r: Response): Promise<T> {
  const texto = await r.text();
  try {
    return (texto ? JSON.parse(texto) : {}) as T;
  } catch {
    // Por ejemplo, una página de error HTML de un proxy: se avisa como error de la API, no se rompe la pantalla
    throw new ApiError(r.status, "La API respondió algo que no se pudo leer.");
  }
}

// GET con copia local (modo sin conexión, clase 07): si la API responde, se guarda la respuesta;
// si no hay conexión con la API (código 0), se devuelve la última copia guardada de esa misma ruta.
export async function getJson<T>(ruta: string): Promise<T> {
  try {
    const datos = await leer<T>(await pedir(ruta));
    avisarCopia(null);
    void guardarCopia(ruta, datos);
    return datos;
  } catch (e) {
    if (e instanceof ApiError && e.codigo === 0) {
      const copia = await leerCopia<T>(ruta);
      if (copia) {
        avisarCopia(copia.fecha);
        return copia.datos;
      }
    }
    throw e;
  }
}

// Encabezado de la clave de idempotencia: si la API ya procesó esa clave, devuelve la misma respuesta
// y no crea un duplicado (manual de persistencia offline, clase 07).
const conClave = (clave?: string) => (clave ? { "X-Idempotency-Key": clave } : undefined);

export async function postJson<T>(ruta: string, dto: unknown, clave?: string): Promise<T> {
  return leer<T>(await pedir(ruta, { method: "POST", body: JSON.stringify(dto), headers: conClave(clave) }));
}

export async function postSinRespuesta(ruta: string, dto?: unknown) {
  await pedir(ruta, { method: "POST", body: dto === undefined ? undefined : JSON.stringify(dto) });
}

export async function deleteJson(ruta: string, dto?: unknown) {
  await pedir(ruta, { method: "DELETE", body: dto === undefined ? undefined : JSON.stringify(dto) });
}

export async function putJson(ruta: string, dto: unknown) {
  await pedir(ruta, { method: "PUT", body: JSON.stringify(dto) });
}


export async function postMultipart<T = unknown>(ruta: string, form: FormData, clave?: string): Promise<T> {
  return leer<T>(await pedir(ruta, { method: "POST", body: form, headers: conClave(clave) }));
}
