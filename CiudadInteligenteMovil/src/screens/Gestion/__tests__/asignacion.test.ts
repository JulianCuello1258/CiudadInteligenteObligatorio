import { describe, expect, it } from "@jest/globals";
import { activosOrdenados, alternar, liderTras, mensajeConfirmacion, puedeAsignar, validarAsignacion } from "../asignacion";
import { ReporteReadDto, UsuarioReadDto } from "../../../types";

const reporte = (extra: Record<string, unknown> = {}) =>
  ({ prioridad: "Alta", reportePrincipalId: null, estado: "Reportado", ...extra }) as unknown as ReporteReadDto;

const usuario = (id: number, nombre: string, activo = true) => ({ id, nombre, activo }) as unknown as UsuarioReadDto;

describe("puedeAsignar", () => {
  it("un reporte verificado, no duplicado y en curso se puede asignar", () => {
    expect(puedeAsignar(reporte())).toBe(true);
    expect(puedeAsignar(reporte({ estado: "En proceso" }))).toBe(true);
  });

  it("no se asigna sin prioridad, si es duplicado, si ya terminó o si no hay reporte", () => {
    expect(puedeAsignar(reporte({ prioridad: null }))).toBe(false);
    expect(puedeAsignar(reporte({ reportePrincipalId: 3 }))).toBe(false);
    expect(puedeAsignar(reporte({ estado: "Solucionado" }))).toBe(false);
    expect(puedeAsignar(null)).toBe(false);
  });
});

describe("activosOrdenados", () => {
  it("deja solo los activos ordenados por nombre", () => {
    const lista = [usuario(1, "Zoe"), usuario(2, "Bruno", false), usuario(3, "Ana")];
    expect(activosOrdenados(lista).map((u) => u.nombre)).toEqual(["Ana", "Zoe"]);
  });
});

describe("alternar", () => {
  it("agrega sin duplicar y quita el id", () => {
    expect(alternar([1], 2, true)).toEqual([1, 2]);
    expect(alternar([1, 2], 2, true)).toEqual([1, 2]);
    expect(alternar([1, 2], 1, false)).toEqual([2]);
  });
});

describe("liderTras", () => {
  it("mantiene al líder si sigue seleccionado", () => {
    expect(liderTras([5, 6], 6)).toBe(6);
  });

  it("si el líder se quita, pasa a ser el primero de la lista", () => {
    expect(liderTras([5, 6], 9)).toBe(5);
    expect(liderTras([5, 6], null)).toBe(5);
  });

  it("sin empleados no hay líder", () => {
    expect(liderTras([], 5)).toBeNull();
  });
});

describe("validarAsignacion y mensajeConfirmacion", () => {
  it("hace falta al menos un empleado y un líder entre los elegidos", () => {
    expect(validarAsignacion([], null)).toBe("Elige al menos un empleado.");
    expect(validarAsignacion([1], null)).toBe("Designa un líder entre los empleados elegidos.");
    expect(validarAsignacion([1], 2)).toBe("Designa un líder entre los empleados elegidos.");
    expect(validarAsignacion([1, 2], 2)).toBeNull();
  });

  it("el mensaje de confirmación nombra al líder y cuenta empleados y recursos", () => {
    const empleados = [usuario(1, "Ana Pérez")];
    expect(mensajeConfirmacion(empleados, 1, 2, 3)).toBe(
      "¿Asignar 2 empleado(s) con Ana Pérez como líder y 3 recurso(s)? Los recursos pasan a En uso.",
    );
    expect(mensajeConfirmacion(empleados, null, 1, 0)).toContain("con - como líder");
  });
});
