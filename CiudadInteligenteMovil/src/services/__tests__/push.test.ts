import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { deleteJson, postSinRespuesta } from "../api";
import { pushDisponible, quitarPush, registrarPush } from "../push";

// Push reales (clase 11, Ejemplo_SIGMA_Push_Real_Expo_SDK_58): token de Expo -> API
jest.mock("expo-constants", () => ({
  __esModule: true,
  ExecutionEnvironment: { StoreClient: "storeClient", Standalone: "standalone" },
  default: { executionEnvironment: "standalone", easConfig: { projectId: "proyecto" } },
}));
jest.mock("expo-device", () => ({ isDevice: true }));
jest.mock("expo-notifications", () => ({
  getPermissionsAsync: jest.fn(async () => ({ status: "granted" })),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: "ExponentPushToken[abc]" })),
}));
jest.mock("../api", () => ({ postSinRespuesta: jest.fn(), deleteJson: jest.fn() }));

const constantes = Constants as unknown as { executionEnvironment: string };

describe("push", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    constantes.executionEnvironment = "standalone";
  });

  it("en Expo Go no hay push: se usan los avisos locales", async () => {
    constantes.executionEnvironment = "storeClient";
    expect(pushDisponible()).toBe(false);
    expect(await registrarPush()).toBe(false);
  });

  it("registra el token en la API con el projectId de EAS", async () => {
    expect(await registrarPush()).toBe(true);
    expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalledWith({ projectId: "proyecto" });
    expect(postSinRespuesta).toHaveBeenCalledWith("api/dispositivos/push-token", {
      token: "ExponentPushToken[abc]",
      plataforma: "ios",
    });
  });

  it("sin permiso no pide el token", async () => {
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({ status: "denied" } as never);
    expect(await registrarPush()).toBe(false);
    expect(Notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
  });

  it("al cerrar sesión quita el token de la API", async () => {
    await registrarPush();
    await quitarPush();
    expect(deleteJson).toHaveBeenCalledWith("api/dispositivos/push-token", expect.objectContaining({ token: "ExponentPushToken[abc]" }));
    expect(await AsyncStorage.getItem("pushToken")).toBeNull();
  });
});
