// Texto de un error capturado con `catch (e: unknown)`: el mensaje de la API (ApiError) o de cualquier Error.
import { ApiError } from "../services/apiError";

export function mensajeDe(e: unknown, generico = "Ocurrió un error inesperado."): string {
  if (e instanceof ApiError) return e.message;
  if (e instanceof Error) return e.message;
  return generico;
}
