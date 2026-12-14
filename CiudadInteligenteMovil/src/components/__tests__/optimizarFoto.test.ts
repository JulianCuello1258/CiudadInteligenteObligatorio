import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { ImagePickerAsset } from "expo-image-picker";
import { optimizarFoto } from "../seleccionFotos";

const mockResize = jest.fn();
const mockSaveAsync = jest.fn(async (_opciones: object) => ({ uri: "file:///cache/achicada.jpg" }));

jest.mock("expo-image-manipulator", () => ({
  SaveFormat: { JPEG: "jpeg" },
  ImageManipulator: {
    manipulate: () => ({ resize: mockResize, renderAsync: async () => ({ saveAsync: mockSaveAsync }) }),
  },
}));
jest.mock("expo", () => ({ ...jest.requireActual<object>("expo"), requireOptionalNativeModule: () => ({}) }));
jest.mock("../permisos", () => ({ permisoCamara: jest.fn() }));

const asset = (width: number, height: number, fileName: string | null = "IMG_1.heic") =>
  ({ uri: "file:///cache/original", width, height, fileName }) as ImagePickerAsset;

beforeEach(() => {
  jest.clearAllMocks();
});

describe("optimizarFoto", () => {
  it("achica a 1920 px el lado más largo y guarda JPEG al 80 %", async () => {
    await optimizarFoto(asset(4000, 3000));
    expect(mockResize).toHaveBeenCalledWith({ width: 1920 });
    expect(mockSaveAsync).toHaveBeenCalledWith({ compress: 0.8, format: "jpeg" });

    await optimizarFoto(asset(3000, 4000));
    expect(mockResize).toHaveBeenLastCalledWith({ height: 1920 });
  });

  it("no agranda una foto chica", async () => {
    await optimizarFoto(asset(800, 600));
    expect(mockResize).not.toHaveBeenCalled();
  });

  it("devuelve la foto nueva como JPEG con su tamaño", async () => {
    const foto = await optimizarFoto(asset(800, 600));
    expect(foto).toEqual({ uri: "file:///cache/achicada.jpg", nombre: "IMG_1.jpg", tipo: "image/jpeg", tamanio: 300 * 1024 });
  });
});
