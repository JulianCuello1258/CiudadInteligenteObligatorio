import { describe, expect, it } from "@jest/globals";
import { recursoVacio, validarRecurso } from "../recursoEditarLogica";
import { RecursoDto } from "../../../types";

const valido = (extra: Partial<RecursoDto> = {}): RecursoDto => ({ ...recursoVacio(), nombre: "Camión 1", tipo: "Vehículo", ...extra });

describe("recursoVacio", () => {
  it("arranca disponible y sin reporte asignado", () => {
    expect(recursoVacio()).toEqual({ id: 0, nombre: "", tipo: "", estado: "Disponible", descripcion: "", reporteId: null });
  });
});

describe("validarRecurso", () => {
  it("un recurso válido no tiene errores", () => {
    expect(validarRecurso(valido())).toEqual({});
  });

  it("el nombre es obligatorio y tiene máximo 100 caracteres", () => {
    expect(validarRecurso(valido({ nombre: " " })).nombre).toBe("El nombre es obligatorio");
    expect(validarRecurso(valido({ nombre: "a".repeat(101) })).nombre).toBe("Máximo 100 caracteres");
  });

  it("el tipo y el estado tienen que venir de los catálogos", () => {
    expect(validarRecurso(valido({ tipo: "" })).tipo).toBe("El tipo es obligatorio");
    expect(validarRecurso(valido({ tipo: "Avión" })).tipo).toBe("Tipo no válido");
    expect(validarRecurso(valido({ estado: "Roto" })).estado).toBe("Estado no válido");
    expect(validarRecurso(valido({ estado: "En uso" })).estado).toBeUndefined();
  });

  it("la descripción admite hasta 500 caracteres, aunque venga nula", () => {
    expect(validarRecurso(valido({ descripcion: "a".repeat(501) })).descripcion).toBe("Máximo 500 caracteres");
    expect(validarRecurso(valido({ descripcion: undefined as unknown as string })).descripcion).toBeUndefined();
  });
});
