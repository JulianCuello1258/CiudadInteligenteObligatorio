import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { claveFoto, descartar, encolarAvance, encolarReporte, sincronizar } from "../cola";
import { leerCola, setUsuarioCola } from "../colaAlmacen";
import { reparacionApi, reporteApi } from "../index";

// Los servicios de la API se simulan: la cola solo debe decidir qué enviar y con qué clave
jest.mock("../index", () => ({
  reporteApi: { crear: jest.fn(), subirFotos: jest.fn() },
  reparacionApi: { agregarAvance: jest.fn() },
}));

const foto = (n: number) => ({ uri: `file:///foto${n}.jpg`, nombre: `foto${n}.jpg`, tipo: "image/jpeg" });
// Al encolar, la foto se copia a la carpeta de documentos de la app (colaArchivos.ts)
const copia = (n: number) => ({
  nombre: `foto${n}.jpg`,
  tipo: "image/jpeg",
  uri: expect.stringMatching(new RegExp(`^file:///documentos/.+-foto${n}\\.jpg$`)),
});
const dto = {
  categoriaId: 1,
  tipoProblemaId: 2,
  descripcion: "Bache grande",
  direccion: "Calle 1",
  latitud: null,
  longitud: null,
  razon: "",
};
const avance = {
  tipo: "Avance",
  descripcion: "Se cambió el caño",
  dificultades: "",
  abordajeDificultades: "",
  recursosUsados: "",
  reemplazaAId: null,
};

const crear = jest.mocked(reporteApi.crear);
const subirFotos = jest.mocked(reporteApi.subirFotos);
const agregarAvance = jest.mocked(reparacionApi.agregarAvance);

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  await setUsuarioCola(1);
  crear.mockResolvedValue({ id: 7 } as never);
  subirFotos.mockResolvedValue({} as never);
  agregarAvance.mockResolvedValue({} as never);
});

describe("encolarReporte y descartar", () => {
  it("usa la clave dada como id del pendiente", async () => {
    await encolarReporte(dto, [], null, "clave-1");
    const cola = await leerCola();
    expect(cola).toHaveLength(1);
    expect(cola[0].id).toBe("clave-1");
    expect(cola[0].tipo).toBe("reporte");
  });

  it("si no se pasa clave genera un UUID", async () => {
    await encolarReporte(dto, []);
    const [p] = await leerCola();
    expect(p.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("descartar quita solo el pendiente indicado", async () => {
    await encolarReporte(dto, [], null, "a");
    await encolarReporte(dto, [], null, "b");
    await descartar("a");
    expect((await leerCola()).map((p) => p.id)).toEqual(["b"]);
  });

  it("claveFoto arma la clave con el número de foto", () => {
    expect(claveFoto("abc", 0)).toBe("abc-foto-0");
    expect(claveFoto("abc", 2)).toBe("abc-foto-2");
  });
});

describe("sincronizar (envío con claves de idempotencia)", () => {
  it("envía el reporte con su clave y cada foto con claveFoto incrementando n", async () => {
    await encolarReporte(dto, [foto(1), foto(2)], null, "clave-1");
    await expect(sincronizar()).resolves.toBe("1 cambio(s) enviado(s).");

    expect(crear).toHaveBeenCalledTimes(1);
    expect(crear).toHaveBeenNthCalledWith(1, dto, "clave-1");
    expect(subirFotos).toHaveBeenCalledTimes(2);
    expect(subirFotos).toHaveBeenNthCalledWith(1, 7, [copia(1)], "clave-1-foto-0");
    expect(subirFotos).toHaveBeenNthCalledWith(2, 7, [copia(2)], "clave-1-foto-1");
    expect(await leerCola()).toEqual([]);
  });

  it("un reporte ya creado no vuelve a crearse y sigue desde la foto pendiente", async () => {
    await encolarReporte(dto, [foto(2)], 7, "clave-1", 1);
    await sincronizar();
    expect(crear).not.toHaveBeenCalled();
    expect(subirFotos).toHaveBeenCalledWith(7, [copia(2)], "clave-1-foto-1");
  });

  it("los avances se envían al reporte de origen con su clave", async () => {
    await encolarAvance(7, avance, [], "clave-av");
    await sincronizar();
    expect(agregarAvance).toHaveBeenCalledWith(7, avance, [], "clave-av");
    expect(await leerCola()).toEqual([]);
  });
});
