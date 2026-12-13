import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ApiError } from "../apiError";
import { setApiUrl } from "../../config/api";
import { setUsuarioCopia } from "../copiaLocal";
import { getJson } from "../http";
import { setToken } from "../sesionApi";

const fetchMock = jest.fn<(url: string, init?: RequestInit) => Promise<Response>>();

function respuesta(status: number, cuerpo: unknown = {}): Response {
  const texto = typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo);
  return { ok: status >= 200 && status < 300, status, text: async () => texto } as unknown as Response;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  await setApiUrl("http://api.test:5050");
  setToken(null);
  setUsuarioCopia(1);
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe("getJson con copia local (modo sin conexión)", () => {
  it("devuelve los datos de la API y guarda una copia", async () => {
    fetchMock.mockResolvedValue(respuesta(200, { id: 3, nombre: "Parque" }));
    await expect(getJson("api/obras/3")).resolves.toEqual({ id: 3, nombre: "Parque" });
    const guardado = await AsyncStorage.getItem("copia:1:api/obras/3");
    expect(guardado).not.toBeNull();
    expect(JSON.parse(guardado as string).datos).toEqual({ id: 3, nombre: "Parque" });
  });

  it("sin conexión devuelve la última copia guardada de esa ruta", async () => {
    fetchMock.mockResolvedValueOnce(respuesta(200, { id: 3 }));
    await getJson("api/obras/3");
    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));
    await expect(getJson("api/obras/3")).resolves.toEqual({ id: 3 });
  });

  it("sin conexión y sin copia lanza ApiError con codigo 0", async () => {
    fetchMock.mockRejectedValue(new TypeError("Network request failed"));
    const e = (await getJson("api/obras/9").catch((err) => err)) as ApiError;
    expect(e).toBeInstanceOf(ApiError);
    expect(e.codigo).toBe(0);
  });

  it("un error de la API (404) no usa la copia, lo propaga", async () => {
    fetchMock.mockResolvedValueOnce(respuesta(200, { id: 3 }));
    await getJson("api/obras/3");
    fetchMock.mockResolvedValueOnce(respuesta(404, ""));
    const e = (await getJson("api/obras/3").catch((err) => err)) as ApiError;
    expect(e.codigo).toBe(404);
  });

  it("las copias son por usuario: otro usuario del celular no ve la copia", async () => {
    fetchMock.mockResolvedValueOnce(respuesta(200, { id: 3 }));
    await getJson("api/obras/3");
    setUsuarioCopia(2);
    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));
    const e = (await getJson("api/obras/3").catch((err) => err)) as ApiError;
    expect(e.codigo).toBe(0);
  });
});
