import { describe, expect, it, jest } from "@jest/globals";
import type { ImagePickerAsset } from "expo-image-picker";
import { calidadCaptura, optimizarFoto } from "../seleccionFotos";

// Simula un development build armado antes de agregar expo-image-manipulator
jest.mock("expo", () => ({ ...jest.requireActual<object>("expo"), requireOptionalNativeModule: () => null }));
jest.mock("expo-image-manipulator", () => {
  throw new Error("no se tiene que cargar");
});
jest.mock("../permisos", () => ({ permisoCamara: jest.fn() }));

describe("optimizarFoto sin el módulo nativo", () => {
  it("devuelve la foto tal cual y la cámara comprime al 80 %", async () => {
    const a = { uri: "file:///cache/original", width: 4000, height: 3000, fileName: "IMG_1.jpg" } as ImagePickerAsset;
    expect(await optimizarFoto(a)).toEqual({ uri: "file:///cache/original", nombre: "IMG_1.jpg", tipo: "image/jpeg", tamanio: 300 * 1024 });
    expect(calidadCaptura()).toBe(0.8);
  });
});
