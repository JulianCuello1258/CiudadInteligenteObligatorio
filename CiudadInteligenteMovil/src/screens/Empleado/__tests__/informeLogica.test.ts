import { describe, expect, it } from "@jest/globals";
import { errorDeInforme, prepararInforme, reemplazaDeParametro } from "../informeLogica";
import { AvanceCreateDto, ReporteReadDto } from "../../../types";

const reporte = (extra: Record<string, unknown> = {}) =>
  ({
    estado: "En proceso",
    empleados: [{ empleadoId: 10 }],
    recursos: [{ nombre: "Camión" }, { nombre: "Pala" }],
    avances: [],
    ...extra,
  }) as unknown as ReporteReadDto;

const informeAnterior = {
  id: 7,
  tipo: "Informe",
  usuarioId: 10,
  reemplazadoPorId: null,
  descripcion: "Se cambió el caño",
  dificultades: "",
  abordajeDificultades: "",
  recursosUsados: "Camión",
};

describe("reemplazaDeParametro", () => {
  it("convierte solo números válidos", () => {
    expect(reemplazaDeParametro("12")).toBe(12);
    expect(reemplazaDeParametro("")).toBeNull();
    expect(reemplazaDeParametro(undefined)).toBeNull();
    expect(reemplazaDeParametro("abc")).toBeNull();
  });
});

describe("prepararInforme", () => {
  it("rechaza al que no está asignado al reporte", () => {
    expect(prepararInforme(reporte(), 99, null).errorCarga).toBe("No estás asignado a este reporte.");
  });

  it("no se cargan informes si el reporte ya no está en curso", () => {
    const r = reporte({ estado: "Solucionado" });
    expect(prepararInforme(r, 10, null).errorCarga).toBe("El reporte está solucionado: ya no se cargan informes.");
  });

  it("sin corrección arranca con los recursos asignados al reporte", () => {
    expect(prepararInforme(reporte(), 10, null)).toEqual({
      errorCarga: null,
      parche: { recursosUsados: "Camión, Pala" },
    });
  });

  it("sin recursos asignados arranca vacío", () => {
    expect(prepararInforme(reporte({ recursos: [] }), 10, null)).toEqual({ errorCarga: null, parche: {} });
  });

  it("una corrección arranca con los datos del informe anterior", () => {
    const r = reporte({ avances: [informeAnterior] });
    const res = prepararInforme(r, 10, 7);
    expect(res.errorCarga).toBeNull();
    expect(res.parche).toEqual({
      tipo: "Informe",
      descripcion: "Se cambió el caño",
      dificultades: "",
      abordajeDificultades: "",
      recursosUsados: "Camión",
      reemplazaAId: 7,
    });
  });

  it("no permite corregir un informe ya reemplazado, ajeno o inexistente", () => {
    const msg = "Ese informe no existe, ya fue corregido o no es tuyo.";
    expect(prepararInforme(reporte({ avances: [{ ...informeAnterior, reemplazadoPorId: 8 }] }), 10, 7).errorCarga).toBe(msg);
    expect(prepararInforme(reporte({ avances: [{ ...informeAnterior, usuarioId: 11 }] }), 10, 7).errorCarga).toBe(msg);
    expect(prepararInforme(reporte({ avances: [] }), 10, 7).errorCarga).toBe(msg);
  });
});

describe("errorDeInforme", () => {
  const foto = { uri: "file://a.jpg", nombre: "a.jpg", tipo: "image/jpeg" };
  const informe = { dificultades: "", abordajeDificultades: "" } as AvanceCreateDto;

  it("un informe sin dificultades y con foto no tiene error", () => {
    expect(errorDeInforme(informe, [foto])).toBeNull();
  });

  it("si hay dificultades hay que contar cómo se resolvieron", () => {
    const conDificultad = { ...informe, dificultades: "Falta agua" } as AvanceCreateDto;
    expect(errorDeInforme(conDificultad, [foto])).toBe("Cuenta cómo resolvieron (o van a resolver) las dificultades.");
    expect(errorDeInforme({ ...conDificultad, abordajeDificultades: "Se trajo agua" } as AvanceCreateDto, [foto])).toBeNull();
  });

  it("exige al menos una foto", () => {
    expect(errorDeInforme(informe, [])).toBe("Adjunta al menos una foto del trabajo.");
  });
});
