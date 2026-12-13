// Error que devuelve la API y su conversión desde la respuesta HTTP.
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

export async function verificar(r: Response) {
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
      405: "La API aún no tiene este endpoint.",
      429: "Hiciste muchos pedidos seguidos. Espera un minuto y prueba de nuevo.",
      500: "Error interno del servidor.",
    };
    mensaje = genericos[r.status] ?? `La API rechazó la operación (código ${r.status}).`;
  }
  throw new ApiError(r.status, mensaje);
}
