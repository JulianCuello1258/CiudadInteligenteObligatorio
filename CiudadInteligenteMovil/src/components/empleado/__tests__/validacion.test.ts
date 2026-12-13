import { describe, expect, it } from "@jest/globals";
import { avanceVacio, hayErrores, validarAvance, validarSolucion } from "../validacion";

describe("validarAvance", () => {
  const base = { ...avanceVacio(), descripcion: "Se cambió el caño principal" };

  it("un avance válido no tiene errores", () => {
    expect(validarAvance(base)).toEqual({});
    expect(hayErrores(validarAvance(base))).toBe(false);
  });

  it("la descripción es obligatoria (también si son solo espacios)", () => {
    expect(validarAvance({ ...base, descripcion: "   " }).descripcion).toBe("Describe el trabajo realizado");
  });

  it("la descripción tiene entre 5 y 2000 caracteres", () => {
    expect(validarAvance({ ...base, descripcion: "abcd" }).descripcion).toBeDefined();
    expect(validarAvance({ ...base, descripcion: "abcde" }).descripcion).toBeUndefined();
    expect(validarAvance({ ...base, descripcion: "a".repeat(2000) }).descripcion).toBeUndefined();
    expect(validarAvance({ ...base, descripcion: "a".repeat(2001) }).descripcion).toBe(
      "La descripción debe tener entre 5 y 2000 caracteres",
    );
  });

  it("los campos opcionales tienen sus máximos", () => {
    const e = validarAvance({
      ...base,
      dificultades: "x".repeat(2001),
      abordajeDificultades: "x".repeat(2001),
      recursosUsados: "x".repeat(1001),
    });
    expect(e.dificultades).toBe("Máximo 2000 caracteres");
    expect(e.abordajeDificultades).toBe("Máximo 2000 caracteres");
    expect(e.recursosUsados).toBe("Máximo 1000 caracteres");
  });
});

describe("validarSolucion", () => {
  it("exige indicar si el resultado fue el esperado", () => {
    expect(validarSolucion({ resultadoEsperado: null, comentario: "" }).resultadoEsperado).toBeDefined();
    expect(validarSolucion({ resultadoEsperado: false, comentario: "" })).toEqual({});
  });

  it("el comentario tiene máximo 1000 caracteres", () => {
    expect(validarSolucion({ resultadoEsperado: true, comentario: "x".repeat(1000) }).comentario).toBeUndefined();
    expect(validarSolucion({ resultadoEsperado: true, comentario: "x".repeat(1001) }).comentario).toBe(
      "Máximo 1000 caracteres",
    );
  });
});

describe("avanceVacio", () => {
  it("arma un avance vacío del tipo pedido", () => {
    expect(avanceVacio()).toMatchObject({ tipo: "Avance", descripcion: "", reemplazaAId: null });
    expect(avanceVacio("Informe").tipo).toBe("Informe");
  });
});
