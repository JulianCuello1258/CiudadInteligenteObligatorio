import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ApiError } from "../apiError";
import { setApiUrl } from "../../config/api";
import { postJson, postMultipart, postSinRespuesta } from "../http";
import { setAlVencerSesion, setToken } from "../sesionApi";

// fetch simulado: cada test define qué responde la API
const fetchMock = jest.fn<(url: string, init?: RequestInit) => Promise<Response>>();

function respuesta(status: number, cuerpo = "{}"): Response {
  return { ok: status >= 200 && status < 300, status, text: async () => cuerpo } as unknown as Response;
}

const encabezados = (n = 0) => (fetchMock.mock.calls[n][1]?.headers ?? {}) as Record<string, string>;

async function errorDe(p: Promise<unknown>): Promise<ApiError> {
  try {
    await p;
  } catch (e) {
    return e as ApiError;
  }
  throw new Error("no lanzó error");
}

beforeEach(async () => {
  await AsyncStorage.clear();
  await setApiUrl("http://api.test:5050");
  setToken(null);
  setAlVencerSesion(null);
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(respuesta(200));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe("encabezado X-Idempotency-Key", () => {
  it("postJson lo manda cuando se pasa la clave", async () => {
    await postJson("api/reportes", { a: 1 }, "clave-1");
    expect(fetchMock.mock.calls[0][0]).toBe("http://api.test:5050/api/reportes");
    expect(encabezados()["X-Idempotency-Key"]).toBe("clave-1");
  });

  it("postJson no lo manda si no hay clave", async () => {
    await postJson("api/reportes", { a: 1 });
    expect(encabezados()).not.toHaveProperty("X-Idempotency-Key");
  });

  it("postMultipart lo manda con la clave y no pone Content-Type JSON", async () => {
    await postMultipart("api/reportes/1/fotos", new FormData(), "clave-foto");
    expect(encabezados()["X-Idempotency-Key"]).toBe("clave-foto");
    expect(encabezados()).not.toHaveProperty("Content-Type");
  });

  it("postMultipart sin clave no lo manda", async () => {
    await postMultipart("api/reportes/1/fotos", new FormData());
    expect(encabezados()).not.toHaveProperty("X-Idempotency-Key");
  });

  it("postSinRespuesta no manda la clave", async () => {
    await postSinRespuesta("api/reportes/1/confirmacion", { ok: true });
    expect(encabezados()).not.toHaveProperty("X-Idempotency-Key");
  });
});

describe("errores de conexión y sesión", () => {
  it("una respuesta que no es JSON da ApiError con el código de la respuesta", async () => {
    fetchMock.mockResolvedValue(respuesta(200, "<html>Bad gateway</html>"));
    const e = await errorDe(postJson("api/reportes", {}));
    expect(e).toBeInstanceOf(ApiError);
    expect(e.codigo).toBe(200);
    expect(e.message).toContain("no se pudo leer");
  });

  it("un error de red da ApiError con codigo 0", async () => {
    fetchMock.mockRejectedValue(new TypeError("Network request failed"));
    const e = await errorDe(postJson("api/reportes", {}));
    expect(e).toBeInstanceOf(ApiError);
    expect(e.codigo).toBe(0);
    expect(e.message).toContain("No se pudo conectar con la API");
  });

  it("un 401 con token llama al callback de sesión vencida", async () => {
    const alVencer = jest.fn<() => void>();
    setAlVencerSesion(alVencer);
    setToken("token-viejo");
    fetchMock.mockResolvedValue(respuesta(401, ""));
    const e = await errorDe(postJson("api/reportes", {}));
    expect(alVencer).toHaveBeenCalledTimes(1);
    expect(e.codigo).toBe(401);
  });

  it("un 401 sin token no llama al callback", async () => {
    const alVencer = jest.fn<() => void>();
    setAlVencerSesion(alVencer);
    fetchMock.mockResolvedValue(respuesta(401, ""));
    await errorDe(postJson("api/auth/login", {}));
    expect(alVencer).not.toHaveBeenCalled();
  });

  it("manda el token como Bearer cuando hay sesión", async () => {
    setToken("abc");
    await postJson("api/reportes", {});
    expect(encabezados()["Authorization"]).toBe("Bearer abc");
  });
});
