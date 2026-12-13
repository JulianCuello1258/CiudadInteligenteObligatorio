import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Aviso } from "../Aviso";

describe("Aviso", () => {
  it("no muestra nada sin texto", async () => {
    await render(<Aviso texto={null} />);
    expect(screen.toJSON()).toBeNull();
  });

  it("muestra el texto del aviso", async () => {
    await render(<Aviso texto="Algo salió mal" />);
    expect(screen.getByText("Algo salió mal")).toBeTruthy();
  });

  it("sin onReintentar no muestra el botón Reintentar", async () => {
    await render(<Aviso texto="Sin conexión" />);
    expect(screen.queryByText("Reintentar")).toBeNull();
  });

  it("con onReintentar muestra el botón y lo llama al tocarlo", async () => {
    const onReintentar = jest.fn();
    await render(<Aviso texto="Sin conexión" onReintentar={onReintentar} />);
    fireEvent.press(screen.getByText("Reintentar"));
    expect(onReintentar).toHaveBeenCalledTimes(1);
  });
});
