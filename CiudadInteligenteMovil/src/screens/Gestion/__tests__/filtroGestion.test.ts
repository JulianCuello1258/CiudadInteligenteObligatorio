import { describe, expect, it } from "@jest/globals";
import { aFiltroApi, filtroInicial, validarFiltro } from "../filtroGestion";

describe("validarFiltro", () => {
  it("el filtro inicial (sin fechas) es válido", () => {
    expect(validarFiltro(filtroInicial)).toBeNull();
  });

  it("rechaza fechas con formato incorrecto", () => {
    expect(validarFiltro({ ...filtroInicial, fechaDesde: "2026/01/01" })).toBe(
      "Revisa las fechas: usa el formato AAAA-MM-DD.",
    );
  });

  it("rechaza un rango con 'Desde' posterior a 'Hasta'", () => {
    expect(validarFiltro({ ...filtroInicial, fechaDesde: "2026-02-10", fechaHasta: "2026-02-09" })).toBe(
      "La fecha 'Desde' tiene que ser antes que 'Hasta'.",
    );
  });
});

describe("aFiltroApi", () => {
  it("convierte fechas vacías o mal escritas a null y conserva el resto", () => {
    const api = aFiltroApi({ ...filtroInicial, fechaDesde: " 2026-01-05 ", fechaHasta: "mal" });
    expect(api.fechaDesde).toBe("2026-01-05");
    expect(api.fechaHasta).toBeNull();
    expect(api.pagina).toBe(1);
    expect(api.tamanio).toBe(20);
  });
});
