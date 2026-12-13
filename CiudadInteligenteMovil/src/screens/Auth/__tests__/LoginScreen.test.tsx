import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import LoginScreen from "../LoginScreen";

// Hook falso con estado: usa la validación real (validarLogin) y no toca la API ni la sesión
jest.mock("../../../hooks/useLogin", () => {
  const React = require("react");
  const { validarLogin } = require("../validacionAuth");
  return {
    useLogin: () => {
      const [email, setEmail] = React.useState("");
      const [password, setPassword] = React.useState("");
      const [errores, setErrores] = React.useState({});
      return {
        email,
        setEmail,
        password,
        setPassword,
        errores,
        error: null,
        cargando: false,
        redirigirA: null,
        entrar: () => setErrores(validarLogin(email, password)),
      };
    },
  };
});

jest.mock("expo-router", () => ({
  Link: ({ children }: { children: unknown }) => children,
  Redirect: () => null,
}));

describe("LoginScreen", () => {
  it("muestra el título y el botón Entrar", async () => {
    await render(<LoginScreen />);
    expect(screen.getByText("Iniciar Sesión")).toBeTruthy();
    expect(screen.getByText("Entrar")).toBeTruthy();
  });

  it("con correo inválido, al tocar Entrar muestra el error", async () => {
    await render(<LoginScreen />);
    await fireEvent.changeText(screen.getByPlaceholderText("Ingresa tu correo electrónico"), "correo-malo");
    await fireEvent.changeText(screen.getByPlaceholderText("Ingresa tu contraseña"), "clave");
    await fireEvent.press(screen.getByText("Entrar"));
    expect(await screen.findByText("Correo no válido")).toBeTruthy();
  });

  it("sin datos muestra los dos errores obligatorios", async () => {
    await render(<LoginScreen />);
    await fireEvent.press(screen.getByText("Entrar"));
    expect(await screen.findByText("El correo es obligatorio")).toBeTruthy();
    expect(screen.getByText("La contraseña es obligatoria")).toBeTruthy();
  });
});
