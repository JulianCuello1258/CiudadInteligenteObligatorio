import { describe, expect, it } from "@jest/globals";
import { emailValido, validarEdicion, validarNuevo } from "../validacionesUsuario";
import { UsuarioCreateDto, UsuarioUpdateDto } from "../../../types";

const nuevo: UsuarioCreateDto = { nombre: "Ana", email: "ana@mail.com", password: "12345678", rol: "Empleado", area: "", cargo: "" } as UsuarioCreateDto;
const edicion: UsuarioUpdateDto = { nombre: "Ana", rol: "Empleado", area: "Obras", cargo: "Jefa", activo: true } as UsuarioUpdateDto;

describe("validarNuevo", () => {
  it("un usuario nuevo válido no tiene errores", () => {
    expect(validarNuevo(nuevo)).toEqual({});
  });

  it("la contraseña necesita 8 caracteres y el correo tiene que ser válido", () => {
    expect(validarNuevo({ ...nuevo, password: "1234567" }).password).toBe("La contraseña debe tener al menos 8 caracteres");
    expect(validarNuevo({ ...nuevo, email: "" }).email).toBe("El correo es obligatorio");
    expect(validarNuevo({ ...nuevo, email: "ana@mail" }).email).toBe("El correo no es válido");
  });

  it("solo se crean empleados o administradores (no ciudadanos)", () => {
    expect(validarNuevo({ ...nuevo, rol: "Administrador" }).rol).toBeUndefined();
    expect(validarNuevo({ ...nuevo, rol: "Ciudadano" }).rol).toBe("Solo se crean empleados o administradores");
    expect(validarNuevo({ ...nuevo, rol: "" }).rol).toBe("El rol es obligatorio");
  });

  it("área y cargo tienen máximo 100 caracteres", () => {
    expect(validarNuevo({ ...nuevo, area: "a".repeat(101) }).area).toBe("Máximo 100 caracteres");
    expect(validarNuevo({ ...nuevo, cargo: "a".repeat(101) }).cargo).toBe("Máximo 100 caracteres");
  });
});

describe("validarEdicion", () => {
  it("una edición válida no tiene errores", () => {
    expect(validarEdicion(edicion)).toEqual({});
  });

  it("el rol tiene que ser de la lista (incluye ciudadano)", () => {
    expect(validarEdicion({ ...edicion, rol: "Ciudadano" }).rol).toBeUndefined();
    expect(validarEdicion({ ...edicion, rol: "Jefe" }).rol).toBe("Rol no válido");
  });

  it("el nombre es obligatorio", () => {
    expect(validarEdicion({ ...edicion, nombre: " " }).nombre).toBe("El nombre es obligatorio");
  });
});

describe("emailValido", () => {
  it("valida el formato del correo ignorando espacios de los extremos", () => {
    expect(emailValido(" ana@mail.com ")).toBe(true);
    expect(emailValido("ana@@mail.com")).toBe(false);
  });
});
