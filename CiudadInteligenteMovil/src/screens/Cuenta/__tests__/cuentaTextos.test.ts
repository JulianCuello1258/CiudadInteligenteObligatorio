import { describe, expect, it } from "@jest/globals";
import { textoNotificaciones } from "../cuenta.textos";

describe("textoNotificaciones", () => {
  it("el administrador se entera de los reportes nuevos", () => {
    expect(textoNotificaciones("Administrador")).toContain("entra un reporte nuevo");
  });

  it("el empleado se entera de sus tareas", () => {
    expect(textoNotificaciones("Empleado")).toContain("te asignan una tarea");
  });

  it("sin rol o ciudadano solo ve los cambios de sus reportes", () => {
    expect(textoNotificaciones("Ciudadano")).toContain("uno de tus reportes cambia de estado.");
    expect(textoNotificaciones()).toBe(textoNotificaciones("Ciudadano"));
  });
});
