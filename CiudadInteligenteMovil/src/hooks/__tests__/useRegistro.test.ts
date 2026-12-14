import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, renderHook } from "@testing-library/react-native";
import { useRegistro } from "../useRegistro";

const mockReplace = jest.fn();
const mockIniciar = jest.fn(async () => {});
const mockRegistrar = jest.fn<(...a: unknown[]) => Promise<boolean>>();
const mockLogin = jest.fn<(...a: unknown[]) => Promise<unknown>>();

jest.mock("expo-router", () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock("../../services", () => ({ authApi: { registrar: (...a: unknown[]) => mockRegistrar(...a), login: (...a: unknown[]) => mockLogin(...a) } }));
jest.mock("../../context/SesionContext", () => ({
  useSesion: () => ({ iniciar: mockIniciar }),
  inicioDelRol: () => "/(tabs)",
}));


async function completarYRegistrar() {
  const { result } = await renderHook(() => useRegistro());
  await act(async () => {
    result.current.set("nombre")("Ana Pérez");
    result.current.set("email")("ana@correo.com");
    result.current.set("password")("Clave1234");
    result.current.set("confirmarPassword")("Clave1234");
  });
  await act(async () => result.current.registrar());
  return result;
}

describe("useRegistro", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("al registrarse inicia sesión y entra directo", async () => {
    mockRegistrar.mockResolvedValue(true);
    mockLogin.mockResolvedValue({ accessToken: "t", nombre: "Ana", rol: "Ciudadano" });
    await completarYRegistrar();
    expect(mockLogin).toHaveBeenCalledWith("ana@correo.com", "Clave1234");
    expect(mockIniciar).toHaveBeenCalled();
    expect(mockReplace).toHaveBeenCalledWith("/(tabs)");
  });

  it("si el login posterior falla, manda al inicio de sesión", async () => {
    mockRegistrar.mockResolvedValue(true);
    mockLogin.mockResolvedValue(null);
    await completarYRegistrar();
    expect(mockIniciar).not.toHaveBeenCalled();
    expect(mockReplace).toHaveBeenCalledWith("/login");
  });

  it("correo ya registrado: muestra el error y no entra", async () => {
    mockRegistrar.mockResolvedValue(false);
    const result = await completarYRegistrar();
    expect(result.current.error).toBe("El correo ya está registrado.");
    expect(mockLogin).not.toHaveBeenCalled();
  });
});
