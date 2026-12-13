import { describe, expect, it } from "@jest/globals";
import { errorRango, ordenarPromedios } from "../estadisticasLogica";

describe("errorRango", () => {
  it("un rango válido (o vacío) no tiene error", () => {
    expect(errorRango("2026-01-01", "2026-12-31")).toBeNull();
    expect(errorRango("", "")).toBeNull();
    expect(errorRango("2026-01-01", "")).toBeNull();
    expect(errorRango("2026-05-01", "2026-05-01")).toBeNull();
  });

  it("una fecha mal escrita o inexistente pide el formato AAAA-MM-DD", () => {
    const msg = "Revisa las fechas: usa el formato AAAA-MM-DD.";
    expect(errorRango("01/01/2026", "")).toBe(msg);
    expect(errorRango("", "2026-02-30")).toBe(msg);
  });

  it("'Desde' no puede ser posterior a 'Hasta'", () => {
    expect(errorRango("2026-06-01", "2026-05-31")).toBe("La fecha 'Desde' tiene que ser antes que 'Hasta'.");
  });
});

describe("ordenarPromedios", () => {
  it("ordena de mayor a menor tiempo promedio sin mutar la lista original", () => {
    const original = [
      { nombre: "Agua", dias: 2 },
      { nombre: "Luz", dias: 9 },
      { nombre: "Basura", dias: 5 },
    ];
    const copia = [...original];
    expect(ordenarPromedios(original).map((p) => p.nombre)).toEqual(["Luz", "Basura", "Agua"]);
    expect(original).toEqual(copia);
  });
});
