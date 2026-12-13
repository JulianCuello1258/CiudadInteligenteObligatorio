import { describe, expect, it, jest } from "@jest/globals";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { useCarga } from "../useCarga";
import { ApiError } from "../../services/api";

// useFocusEffect solo importa en la app real; acá se simula como un efecto normal
jest.mock("expo-router", () => {
  const react = require("react");
  return { useFocusEffect: (fn: () => void) => react.useEffect(fn, [fn]) };
});

describe("useCarga", () => {
  it("carga los datos al resolver y deja de estar cargando", async () => {
    const cargar = jest.fn(async () => [1, 2, 3]);
    const { result } = await renderHook(() => useCarga(cargar, []));

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.datos).toEqual([1, 2, 3]);
    expect(result.current.error).toBeNull();
  });

  it("está cargando mientras la API responde", async () => {
    let responder!: (v: number[]) => void;
    const cargar = jest.fn(() => new Promise<number[]>((r) => (responder = r)));
    const { result } = await renderHook(() => useCarga(cargar, []));
    expect(result.current.cargando).toBe(true);
    await act(async () => responder([9]));
    expect(result.current.cargando).toBe(false);
    expect(result.current.datos).toEqual([9]);
  });

  it("un ApiError muestra su mensaje como error", async () => {
    const cargar = jest.fn(async (): Promise<number[]> => {
      throw new ApiError(403, "No tienes permiso para hacer esto.");
    });
    const { result } = await renderHook(() => useCarga(cargar, []));

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.error).toBe("No tienes permiso para hacer esto.");
    expect(result.current.datos).toBeNull();
  });

  it("cualquier otro error muestra el mensaje genérico", async () => {
    const cargar = jest.fn(async (): Promise<number[]> => {
      throw new TypeError("boom");
    });
    const { result } = await renderHook(() => useCarga(cargar, []));

    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.error).toBe("No se pudo cargar la información. Intenta de nuevo.");
  });

  it("recargar vuelve a pedir los datos a la API", async () => {
    let n = 0;
    const cargar = jest.fn(async () => ++n);
    const { result } = await renderHook(() => useCarga(cargar, []));

    await waitFor(() => expect(result.current.datos).toBe(1));
    await act(async () => {
      await result.current.recargar();
    });
    expect(cargar).toHaveBeenCalledTimes(2);
    expect(result.current.datos).toBe(2);
  });

  it("recargar limpia un error anterior", async () => {
    let fallar = true;
    const cargar = jest.fn(async () => {
      if (fallar) throw new TypeError("x");
      return "ok";
    });
    const { result } = await renderHook(() => useCarga(cargar, []));
    await waitFor(() => expect(result.current.error).not.toBeNull());

    fallar = false;
    await act(async () => {
      await result.current.recargar();
    });
    expect(result.current.error).toBeNull();
    expect(result.current.datos).toBe("ok");
  });
});
