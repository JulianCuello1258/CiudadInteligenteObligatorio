import { afterEach, describe, expect, it } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApiUrl } from "../api";

const g = globalThis as unknown as { __DEV__: boolean };

afterEach(async () => {
  g.__DEV__ = true;
  await AsyncStorage.clear();
});

describe("getApiUrl", () => {
  it("en desarrollo acepta http:// y saca la barra final", async () => {
    await AsyncStorage.setItem("apiUrl", "http://192.168.0.5:5050/");
    expect(await getApiUrl()).toBe("http://192.168.0.5:5050");
  });

  it("en la app publicada descarta las direcciones http://", async () => {
    g.__DEV__ = false;
    await AsyncStorage.setItem("apiUrl", "http://192.168.0.5:5050");
    await expect(getApiUrl()).rejects.toThrow("https://");
  });

  it("en la app publicada usa la dirección https://", async () => {
    g.__DEV__ = false;
    await AsyncStorage.setItem("apiUrl", "https://api.ejemplo.com");
    expect(await getApiUrl()).toBe("https://api.ejemplo.com");
  });
});
