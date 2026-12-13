import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ApiError } from "../apiError";
import { encolarReporte, sincronizar } from "../cola";
import { getEstadoCola, leerCola, reintentar, setUsuarioCola } from "../colaAlmacen";
import { MAX_INTENTOS } from "../colaTipos";
import { reporteApi } from "../index";

// Intentos con límite y fecha de la última sincronización (clase 07: attempts y LAST_SYNC_KEY)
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

describe("intentos y última sincronización", () => {
  it("cada rechazo suma un intento y al llegar al límite deja de reintentarse", async () => {
    await encolarReporte(dto, [], null, "a");
    crear.mockRejectedValue(new ApiError(500, "Error del servidor"));

    for (let i = 0; i < MAX_INTENTOS; i++) await sincronizar();
    expect((await leerCola())[0].intentos).toBe(MAX_INTENTOS);
    expect(crear).toHaveBeenCalledTimes(MAX_INTENTOS);

    await sincronizar();
    expect(crear).toHaveBeenCalledTimes(MAX_INTENTOS);
  });

  it("reintentar vuelve a habilitar el pendiente", async () => {
    await encolarReporte(dto, [], null, "a");
    crear.mockRejectedValue(new ApiError(500, "Error del servidor"));
    for (let i = 0; i < MAX_INTENTOS; i++) await sincronizar();

    await reintentar("a");
    crear.mockResolvedValueOnce({ id: 9 } as never);
    await sincronizar();
    expect(await leerCola()).toEqual([]);
  });

  it("guarda la fecha cuando la sincronización termina sin cortes", async () => {
    await encolarReporte(dto, [], null, "a");
    crear.mockResolvedValueOnce({ id: 9 } as never);
    await sincronizar();
    expect(getEstadoCola().ultimaSincronizacion).not.toBeNull();
  });

  it("si se corta por falta de conexión no cambia la fecha", async () => {
    await encolarReporte(dto, [], null, "a");
    crear.mockRejectedValue(new ApiError(0, "sin conexión"));
    await sincronizar();
    expect(getEstadoCola().ultimaSincronizacion).toBeNull();
  });
});
