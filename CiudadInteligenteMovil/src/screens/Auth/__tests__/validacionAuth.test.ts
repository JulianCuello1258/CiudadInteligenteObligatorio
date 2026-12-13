import { describe, expect, it } from "@jest/globals";
import { emailValido, validarCodigo, validarLogin, validarRegistro } from "../validacionAuth";

const registroBase = { nombre: "Ana", email: "ana@mail.com", password: "12345678", confirmarPassword: "12345678" };

describe("emailValido", () => {
  it("acepta un correo con formato básico", () => {
    expect(emailValido("ana@mail.com")).toBe(true);
    expect(emailValido("  ana@mail.com  ")).toBe(true);
  });

  it("rechaza correos sin arroba, sin dominio o con espacios", () => {
    expect(emailValido("ana.mail.com")).toBe(false);
    expect(emailValido("ana@mail")).toBe(false);
    expect(emailValido("ana @mail.com")).toBe(false);
  });
});

describe("validarLogin", () => {
  it("sin errores con correo válido y contraseña", () => {
    expect(validarLogin("ana@mail.com", "x")).toEqual({});
  });

  it("pide el correo y la contraseña si están vacíos", () => {
    expect(validarLogin("   ", "")).toEqual({
      email: "El correo es obligatorio",
      password: "La contraseña es obligatoria",
    });
  });

  it("marca correo no válido aunque la contraseña esté cargada", () => {
    expect(validarLogin("ana", "x")).toEqual({ email: "Correo no válido" });
  });
});

describe("validarRegistro", () => {
  it("un registro completo no tiene errores", () => {
    expect(validarRegistro(registroBase)).toEqual({});
  });

  it("la contraseña necesita al menos 8 caracteres", () => {
    expect(validarRegistro({ ...registroBase, password: "1234567", confirmarPassword: "1234567" }).password).toBe(
      "La contraseña debe tener al menos 8 caracteres",
    );
    expect(validarRegistro({ ...registroBase, password: "12345678", confirmarPassword: "12345678" }).password).toBeUndefined();
  });

  it("detecta contraseñas que no coinciden", () => {
    expect(validarRegistro({ ...registroBase, confirmarPassword: "otra-clave" }).confirmarPassword).toBe(
      "Las contraseñas no coinciden",
    );
  });

  it("el nombre no puede ser solo espacios", () => {
    expect(validarRegistro({ ...registroBase, nombre: "   " }).nombre).toBe("El nombre es obligatorio");
  });

  it("reporta el correo vacío y no válido", () => {
    expect(validarRegistro({ ...registroBase, email: "" }).email).toBe("El correo es obligatorio");
    expect(validarRegistro({ ...registroBase, email: "x@y" }).email).toBe("Correo no válido");
  });
});

describe("validarCodigo", () => {
  it("el código tiene que tener exactamente 6 caracteres", () => {
    expect(validarCodigo("ana@mail.com", "123456")).toEqual({});
    expect(validarCodigo("ana@mail.com", "12345")).toEqual({ codigo: "El código tiene 6 caracteres" });
    expect(validarCodigo("ana@mail.com", "1234567")).toEqual({ codigo: "El código tiene 6 caracteres" });
  });

  it("el código vacío y el correo inválido se reportan", () => {
    expect(validarCodigo("", "   ")).toEqual({ email: "El correo es obligatorio", codigo: "El código es obligatorio" });
    expect(validarCodigo("nope", "123456")).toEqual({ email: "Correo no válido" });
  });
});
