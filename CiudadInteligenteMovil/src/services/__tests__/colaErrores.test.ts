import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { ApiError } from "../apiError";
import { encolarReporte, sincronizar } from "../cola";
import { leerCola, setUsuarioCola } from "../colaAlmacen";
import { reporteApi } from "../index";

// Mismos servicios simulados que cola.test.ts: acá se prueban los cortes y los rechazos
jest.mock("../index", () => ({
  reporteApi: { crear: jest.fn(), subirFotos: jest.fn() },
  reparacionApi: { agregarAvance: jest.fn() },
}));

const dto = {
  categoriaId: 1,
  tipoProblemaId: 2,
  descripcion: "Bache grande",
  direccion: "Calle 1",
  latitud: null,
  longitud: null,
  razon: "",
};

const crear = jest.mocked(reporteApi.crear);

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  await setUsuarioCola(1);
});

describe("sincronizar con errores de la API", () => {
  it("sin red (NetInfo.fetch) no intenta enviar y conserva la cola", async () => {
    await encolarReporte(dto, [], null, "a");
    jest.mocked(NetInfo.fetch).mockResolvedValueOnce({ isConnected: false } as never);

    await expect(sincronizar()).resolves.toContain("Sin conexión");
    expect(crear).not.toHaveBeenCalled();
    expect((await leerCola()).map((p) => p.id)).toEqual(["a"]);
  });

  it("sin conexión (codigo 0) se corta y conserva la cola", async () => {
    await encolarReporte(dto, [], null, "a");
    await encolarReporte(dto, [], null, "b");
    crear.mockRejectedValue(new ApiError(0, "No se pudo conectar con la API."));

    const mensaje = await sincronizar();
    expect(mensaje).toContain("Sigue sin conexión");
    expect(crear).toHaveBeenCalledTimes(1);
    const cola = await leerCola();
    expect(cola.map((p) => p.id)).toEqual(["a", "b"]);
    expect(cola[0].error).toBeFalsy();
  });

  it("si se corta a mitad, lo enviado se quita y el resto queda", async () => {
    await encolarReporte(dto, [], null, "a");
    await encolarReporte(dto, [], null, "b");
    crear
      .mockResolvedValueOnce({ id: 7 } as never)
      .mockRejectedValueOnce(new ApiError(0, "sin conexión"));

    await expect(sincronizar()).resolves.toContain("1 enviado(s)");
    expect((await leerCola()).map((p) => p.id)).toEqual(["b"]);
  });

  it("si la API rechaza (400) el pendiente queda con el error", async () => {
    await encolarReporte(dto, [], null, "a");
    crear.mockRejectedValue(new ApiError(400, "El reporte ya está cerrado"));

    const mensaje = await sincronizar();
    expect(mensaje).toBe("0 enviado(s). La API rechazó 1: revisa el motivo en Cuenta.");
    const [p] = await leerCola();
    expect(p.id).toBe("a");
    expect(p.error).toBe("El reporte ya está cerrado");
  });

  it("un rechazo no frena al resto: los siguientes igual se envían", async () => {
    await encolarReporte(dto, [], null, "a");
    await encolarReporte(dto, [], null, "b");
    crear
      .mockRejectedValueOnce(new ApiError(400, "Cerrado"))
      .mockResolvedValueOnce({ id: 8 } as never);

    await expect(sincronizar()).resolves.toBe("1 enviado(s). La API rechazó 1: revisa el motivo en Cuenta.");
    const cola = await leerCola();
    expect(cola.map((p) => p.id)).toEqual(["a"]);
    expect(cola[0].error).toBe("Cerrado");
  });

  it("una sesión vencida (401) corta el envío y deja la cola", async () => {
    await encolarReporte(dto, [], null, "a");
    crear.mockRejectedValue(new ApiError(401, "Tu sesión expiró"));

    await expect(sincronizar()).resolves.toContain("La sesión venció");
    expect((await leerCola()).map((p) => p.id)).toEqual(["a"]);
  });

  it("sin pendientes responde que no hay cambios", async () => {
    await expect(sincronizar()).resolves.toBe("No hay cambios pendientes.");
    expect(crear).not.toHaveBeenCalled();
  });
});
