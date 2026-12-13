import { describe, expect, it } from "@jest/globals";
import { aFecha, aTexto } from "../fecha";

describe("fecha (formato AAAA-MM-DD de la API)", () => {
  it("aTexto rellena mes y día con cero", () => {
    expect(aTexto(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(aTexto(new Date(2025, 11, 31))).toBe("2025-12-31");
  });

  it("aFecha lee el texto de la API como fecha local", () => {
    const f = aFecha("2026-03-09");
    expect([f.getFullYear(), f.getMonth(), f.getDate()]).toEqual([2026, 2, 9]);
  });

  it("aTexto y aFecha son inversos", () => {
    expect(aTexto(aFecha("2024-02-29"))).toBe("2024-02-29");
  });

  it("un texto inválido devuelve una fecha (hoy) en vez de romper", () => {
    const f = aFecha("no es fecha");
    expect(f).toBeInstanceOf(Date);
    expect(Number.isNaN(f.getTime())).toBe(false);
  });
});
