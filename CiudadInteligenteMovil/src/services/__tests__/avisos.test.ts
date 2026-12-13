import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { revisarCambios } from "../avisosCambios";
import { datosDelRol } from "../avisosDatos";

// Avisos locales en Expo Go (clase 11, 01-notificacion-local): la app compara con la revisión anterior
jest.mock("expo-notifications", () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ status: "granted" })),
  scheduleNotificationAsync: jest.fn(),
  AndroidImportance: { HIGH: 4 },
}));
jest.mock("../push", () => ({ registrarPush: jest.fn(), quitarPush: jest.fn() }));
jest.mock("../avisosDatos", () => ({ datosDelRol: jest.fn() }));

const sesion = { token: "t", nombre: "Ana", rol: "Ciudadano", usuarioId: 7, expiraUtc: "" };
const rep = (id: number, estado: string) => ({ id, estado, tipoProblema: "Bache" });
const datos = jest.mocked(datosDelRol);
const programar = jest.mocked(Notifications.scheduleNotificationAsync);
const conDatos = (d: object) => datos.mockResolvedValue({ todos: [], tareas: [], mios: [], ...d } as never);
const titulos = () => programar.mock.calls.map((c) => c[0].content.title);

describe("revisarCambios", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem("avisosActivos", "1");
    jest.clearAllMocks();
  });

  it("la primera revisión solo guarda, no avisa", async () => {
    conDatos({ mios: [rep(1, "Reportado")] });
    await revisarCambios(sesion);
    expect(programar).not.toHaveBeenCalled();
  });

  it("avisa cuando un reporte propio cambia de estado y abre su detalle", async () => {
    conDatos({ mios: [rep(1, "Reportado")] });
    await revisarCambios(sesion);
    conDatos({ mios: [rep(1, "En proceso")] });
    await revisarCambios(sesion);
    expect(titulos()).toEqual(["Tu reporte cambió de estado"]);
    expect(programar.mock.calls[0][0].content.data).toEqual({ ruta: "/reporte/1" });
  });

  it("avisa tareas nuevas al empleado y reportes nuevos al administrador", async () => {
    conDatos({ tareas: [] });
    await revisarCambios({ ...sesion, rol: "Empleado" });
    conDatos({ tareas: [rep(3, "En proceso")], todos: [rep(4, "Reportado")] });
    await revisarCambios({ ...sesion, rol: "Empleado" });
    expect(titulos()).toEqual(["Nuevo reporte", "Nueva tarea asignada"]);
  });

  it("no avisa si los avisos están apagados o no hay permiso", async () => {
    await AsyncStorage.removeItem("avisosActivos");
    await revisarCambios(sesion);
    await AsyncStorage.setItem("avisosActivos", "1");
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({ status: "denied" } as never);
    await revisarCambios(sesion);
    expect(datos).not.toHaveBeenCalled();
  });

  it("sin conexión no avisa ni borra lo guardado", async () => {
    conDatos({ mios: [rep(1, "Reportado")] });
    await revisarCambios(sesion);
    datos.mockRejectedValueOnce(new Error("sin red"));
    await revisarCambios(sesion);
    conDatos({ mios: [rep(1, "Solucionado")] });
    await revisarCambios(sesion);
    expect(titulos()).toEqual(["Tu reporte cambió de estado"]);
  });
});
