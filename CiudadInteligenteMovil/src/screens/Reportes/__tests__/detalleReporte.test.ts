import { describe, expect, it, jest } from "@jest/globals";
import { relacionConReporte, rutaVolver } from "../detalleReporte.logica";
import { ReporteReadDto } from "../../../types";

// GestionAdmin arrastra react-native-maps (nativo). Solo se reexportan las reglas puras, que son las reales.
jest.mock("../../../components/detalle/GestionAdmin", () => require("../../../components/detalle/gestion/reglas"));

const reporte = (extra: Record<string, unknown> = {}) =>
  ({
    id: 1,
    autorId: 5,
    estado: "Reportado",
    prioridad: "Alta",
    reportePrincipalId: null,
    empleados: [{ empleadoId: 10 }],
    ...extra,
  }) as unknown as ReporteReadDto;

describe("relacionConReporte", () => {
  it("sin reporte no hay relación con nada", () => {
    expect(relacionConReporte(null, 5, false, false)).toEqual({
      esAdministrador: false,
      esAutor: false,
      esDelEquipo: false,
      puedeAsignar: false,
    });
  });

  it("detecta al autor, sin confundir con reportes de autor 0", () => {
    expect(relacionConReporte(reporte(), 5, false, false).esAutor).toBe(true);
    expect(relacionConReporte(reporte({ autorId: 0 }), 0, false, false).esAutor).toBe(false);
  });

  it("el equipo solo cuenta para empleados asignados", () => {
    expect(relacionConReporte(reporte(), 10, false, true).esDelEquipo).toBe(true);
    expect(relacionConReporte(reporte(), 10, false, false).esDelEquipo).toBe(false);
  });

  it("solo se puede asignar un reporte verificado, no duplicado y en curso", () => {
    expect(relacionConReporte(reporte(), 1, true, false).puedeAsignar).toBe(true);
    expect(relacionConReporte(reporte({ prioridad: null }), 1, true, false).puedeAsignar).toBe(false);
    expect(relacionConReporte(reporte({ reportePrincipalId: 2 }), 1, true, false).puedeAsignar).toBe(false);
    expect(relacionConReporte(reporte({ estado: "Rechazado" }), 1, true, false).puedeAsignar).toBe(false);
  });
});

describe("rutaVolver", () => {
  const base = { esAdministrador: false, esAutor: false, esDelEquipo: false, puedeAsignar: false };

  it("cada rol vuelve a su listado, en orden de prioridad", () => {
    expect(rutaVolver({ ...base, esAdministrador: true, esAutor: true })).toBe("/gestion");
    expect(rutaVolver({ ...base, esDelEquipo: true, esAutor: true })).toBe("/tareas");
    expect(rutaVolver({ ...base, esAutor: true })).toBe("/mis-reportes");
    expect(rutaVolver(base)).toBe("/reportes");
  });
});
