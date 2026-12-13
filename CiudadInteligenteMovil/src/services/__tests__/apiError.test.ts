import { describe, expect, it } from "@jest/globals";
import { ApiError, verificar } from "../apiError";

// Respuesta simulada: verificar solo usa ok, status y text()
function respuesta(status: number, cuerpo = ""): Response {
  return { ok: status >= 200 && status < 300, status, text: async () => cuerpo } as unknown as Response;
}

async function errorDe(r: Response): Promise<ApiError> {
  try {
    await verificar(r);
  } catch (e) {
    return e as ApiError;
  }
  throw new Error("verificar no lanzó error");
}

describe("verificar (conversión de respuestas de la API)", () => {
  it("no hace nada si la respuesta es correcta", async () => {
    await expect(verificar(respuesta(200, "{}"))).resolves.toBeUndefined();
  });

  it("arma el mensaje con los errores de validación de ASP.NET (400)", async () => {
    const cuerpo = JSON.stringify({ errors: { Descripcion: ["Es obligatoria"], Direccion: ["Muy corta", "Inválida"] } });
    const e = await errorDe(respuesta(400, cuerpo));
    expect(e).toBeInstanceOf(ApiError);
    expect(e.codigo).toBe(400);
    expect(e.message).toBe("Es obligatoria\nMuy corta\nInválida");
  });

  it("usa el texto plano de la API (BadRequest(\"mensaje\"))", async () => {
    const e = await errorDe(respuesta(400, '"El reporte ya está cerrado"'));
    expect(e.codigo).toBe(400);
    expect(e.message).toBe("El reporte ya está cerrado");
  });

  it("un 400 con JSON sin errores cae en el mensaje genérico con el código", async () => {
    const e = await errorDe(respuesta(400, JSON.stringify({ title: "Bad Request" })));
    expect(e.message).toBe("La API rechazó la operación (código 400).");
  });

  it("un 401 sin cuerpo da el mensaje de sesión vencida", async () => {
    const e = await errorDe(respuesta(401));
    expect(e.codigo).toBe(401);
    expect(e.message).toBe("Tu sesión expiró o no iniciaste sesión. Vuelve a entrar.");
  });

  it("un 404 en JSON usa el mensaje genérico de no encontrado", async () => {
    const e = await errorDe(respuesta(404, JSON.stringify({ title: "Not Found" })));
    expect(e.message).toBe("No se encontró el dato.");
  });

  it("un 409 con texto plano muestra ese texto", async () => {
    const e = await errorDe(respuesta(409, "Ya existe una categoría con ese nombre"));
    expect(e.codigo).toBe(409);
    expect(e.message).toBe("Ya existe una categoría con ese nombre");
  });

  it("un 500 ignora el texto y usa el mensaje genérico del servidor", async () => {
    const e = await errorDe(respuesta(500, "System.NullReferenceException at ..."));
    expect(e.message).toBe("Error interno del servidor.");
  });

  it("un código sin mensaje propio usa el genérico con el número", async () => {
    const e = await errorDe(respuesta(422));
    expect(e.codigo).toBe(422);
    expect(e.message).toBe("La API rechazó la operación (código 422).");
  });
});
