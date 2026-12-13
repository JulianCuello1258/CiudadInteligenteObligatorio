// Cliente HTTP de la app. Es el equivalente a ApiBase.cs de la web:
//  1) manda el token (Authorization: Bearer ...) si hay sesión
//  2) revisa la respuesta y convierte los errores en ApiError con un mensaje entendible
//  3) lee el JSON de la respuesta
// Patrón tomado de SIGMA_Integral (clase 14): fetch + AbortController + URL de la API configurable.
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { avisarCopia, guardarCopia, leerCopia } from "./copiaLocal";

const CLAVE_URL = "apiUrl";
let token: string | null = null;

// Lo llama el contexto de sesión cada vez que alguien entra o sale
export function setToken(nuevo: string | null) {
  token = nuevo;
}

// Qué hacer si la API responde 401 a un pedido que llevaba token (sesión vencida o inválida).
// Como en el ejemplo de seguridad de la clase 08 (if (response.status === 401) logout()),
// el contexto de sesión registra acá su función para cerrar la sesión.
let alVencerSesion: (() => void) | null = null;
export function setAlVencerSesion(fn: (() => void) | null) {
  alVencerSesion = fn;
}

// Puerto donde se levanta la API para el celular (npm run api)
const PUERTO_API = process.env.EXPO_PUBLIC_API_PORT || "5050";

// Dirección automática: Expo Go sabe la IP de la PC desde donde se cargó la app
// (hostUri = "192.168.x.x:8081"). La API corre en esa misma PC, así que se usa esa IP
// con el puerto de la API. Así no hay que cambiar nada al cambiar de red (casa, instituto).
export function getApiUrlAutomatica(): string | null {
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:${PUERTO_API}` : null;
}

// Si se guardó una dirección a mano en "Dirección de la API", se usa esa;
// si no, la automática.
export async function getApiUrl() {
  return (
    (await AsyncStorage.getItem(CLAVE_URL)) ||
    getApiUrlAutomatica() ||
    process.env.EXPO_PUBLIC_API_URL ||
    `http://192.168.1.10:${PUERTO_API}`
  ).replace(/\/$/, "");
}

export async function usaUrlManual() {
  return (await AsyncStorage.getItem(CLAVE_URL)) !== null;
}

export async function setApiUrl(url: string) {
  if (url.trim()) await AsyncStorage.setItem(CLAVE_URL, url.trim());
  else await AsyncStorage.removeItem(CLAVE_URL);
}

// Error que devuelve la API (400, 401, 403, 404, 409, 500...). El message ya está listo para mostrar.
export class ApiError extends Error {
  constructor(
    public codigo: number,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

// La API devuelve los errores como texto plano: BadRequest("mensaje"), Conflict("mensaje").
// Las validaciones de los DTOs ([Required], [StringLength]...) llegan como JSON (ProblemDetails):
// de ahí se toman los mensajes de "errors". Si no hay nada útil, se usa un mensaje genérico.
function mensajesDeValidacion(texto: string): string | null {
  try {
    const errores = JSON.parse(texto)?.errors as Record<string, string[]> | undefined;
    const lista = errores ? Object.values(errores).flat().filter(Boolean) : [];
    return lista.length ? lista.join("\n") : null;
  } catch {
    return null;
  }
}

async function verificar(r: Response) {
  if (r.ok) return;
  const texto = await r.text().catch(() => "");
  const esTextoPlano = texto.trim() !== "" && !texto.trimStart().startsWith("{");
  let mensaje: string;
  const validacion = r.status === 400 ? mensajesDeValidacion(texto) : null;
  if (esTextoPlano && r.status !== 500) {
    mensaje = texto.trim().replace(/^"|"$/g, "");
  } else if (validacion) {
    mensaje = validacion;
  } else {
    const genericos: Record<number, string> = {
      401: "Tu sesión expiró o no iniciaste sesión. Vuelve a entrar.",
      403: "No tienes permiso para hacer esto.",
      404: "No se encontró el dato.",
      405: "La API Aún no tiene este endpoint.",
      500: "Error interno del servidor.",
    };
    mensaje = genericos[r.status] ?? `La API rechazó la operación (código ${r.status}).`;
  }
  throw new ApiError(r.status, mensaje);
}

async function pedir(ruta: string, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    const r = await fetch((await getApiUrl()) + "/" + ruta.replace(/^\//, ""), {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers as Record<string, string> | undefined),
      },
    });
    if (r.status === 401 && token) alVencerSesion?.();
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
  return (texto ? JSON.parse(texto) : {}) as T;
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

// Foto elegida con expo-image-picker (cámara o galería)
export type FotoLocal = { uri: string; nombre: string; tipo: string };

// Agrega las fotos al formulario, todas con el nombre de campo indicado (la API usa "fotos")
export function agregarFotos(form: FormData, fotos: FotoLocal[], campo = "fotos") {
  for (const f of fotos) {
    // En React Native un archivo de FormData se manda como { uri, name, type }
    form.append(campo, { uri: f.uri, name: f.nombre, type: f.tipo } as any);
  }
}

// Arma el query string ignorando valores vacíos
export function query(params: Record<string, string | number | boolean | null | undefined>) {
  const partes = Object.entries(params)
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`);
  return partes.length ? "?" + partes.join("&") : "";
}
