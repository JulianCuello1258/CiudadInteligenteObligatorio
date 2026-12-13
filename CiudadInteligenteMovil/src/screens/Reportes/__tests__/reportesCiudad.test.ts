import { describe, expect, it } from "@jest/globals";
import { errorDeFechas, fechaValida, filtroInicial } from "../reportesCiudad.logica";

describe("fechaValida", () => {
  it("acepta fechas reales con formato AAAA-MM-DD", () => {
    expect(fechaValida("2026-12-13")).toBe(true);
    expect(fechaValida("2024-02-29")).toBe(true);
  });

  it("rechaza formatos incorrectos y fechas inexistentes", () => {
    expect(fechaValida("13/12/2026")).toBe(false);
    expect(fechaValida("2026-1-3")).toBe(false);
    expect(fechaValida("2026-02-30")).toBe(false);
    expect(fechaValida("")).toBe(false);
  });

  // Antes comparaba con toISOString() (UTC) y en zonas UTC+ rechazaba fechas válidas
  it("una fecha válida se acepta en cualquier zona horaria", () => {
    expect(fechaValida("2026-03-10")).toBe(true);
  });
});

describe("errorDeFechas", () => {
  it("sin fechas o con fechas válidas en orden no hay error", () => {
    expect(errorDeFechas("", "")).toBeNull();
    expect(errorDeFechas("2026-01-01", "2026-01-31")).toBeNull();
    expect(errorDeFechas("2026-01-01", "")).toBeNull();
  });

  it("señala cada fecha mal escrita por separado", () => {
    expect(errorDeFechas("01-01-2026", "")).toBe("La fecha 'Desde' tiene que tener el formato AAAA-MM-DD.");
    expect(errorDeFechas("", "2026-13-01")).toBe("La fecha 'Hasta' tiene que tener el formato AAAA-MM-DD.");
  });

  it("'Desde' no puede ser posterior a 'Hasta'", () => {
    expect(errorDeFechas("2026-02-02", "2026-02-01")).toBe("La fecha 'Desde' tiene que ser antes que 'Hasta'.");
  });

  it("el filtro inicial pide 10 reportes por página sin fechas", () => {
    expect(filtroInicial.tamanio).toBe(10);
    expect(filtroInicial.fechaDesde).toBeNull();
  });
});
