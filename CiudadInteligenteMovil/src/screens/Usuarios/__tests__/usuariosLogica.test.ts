import { describe, expect, it } from "@jest/globals";
import { dtoCambioActivo, mensajeCambioActivo } from "../usuariosLogica";
import { UsuarioReadDto } from "../../../types";

const usuario = (extra: Record<string, unknown> = {}) =>
  ({ id: 1, nombre: "Ana", rol: "Empleado", area: null, cargo: "Técnica", activo: true, ...extra }) as unknown as UsuarioReadDto;

describe("mensajeCambioActivo", () => {
  it("al desactivar avisa que no podrá iniciar sesión y del líder", () => {
    const msg = mensajeCambioActivo(usuario());
    expect(msg).toContain("¿Desactivar a Ana?");
    expect(msg).toContain("No podrá iniciar sesión");
    expect(msg).toContain("cambiar el líder");
  });

  it("al reactivar solo pregunta", () => {
    expect(mensajeCambioActivo(usuario({ activo: false }))).toBe("¿Volver a activar a Ana?");
  });
});

describe("dtoCambioActivo", () => {
  it("invierte el estado activo y completa area y cargo vacíos", () => {
    expect(dtoCambioActivo(usuario())).toEqual({ nombre: "Ana", rol: "Empleado", area: "", cargo: "Técnica", activo: false });
    expect(dtoCambioActivo(usuario({ activo: false, area: "Obras" })).activo).toBe(true);
  });
});
