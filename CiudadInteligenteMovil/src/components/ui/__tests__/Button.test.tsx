import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Button } from "../Button";

describe("Button", () => {
  it("muestra el título y llama onPress al tocarlo", async () => {
    const onPress = jest.fn();
    await render(<Button title="Guardar" onPress={onPress} />);
    fireEvent.press(screen.getByRole("button", { name: "Guardar" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("deshabilitado no llama onPress", async () => {
    const onPress = jest.fn();
    await render(<Button title="Guardar" onPress={onPress} disabled />);
    fireEvent.press(screen.getByRole("button", { name: "Guardar" }));
    expect(onPress).not.toHaveBeenCalled();
  });

  it("expone el estado deshabilitado a accesibilidad", async () => {
    await render(<Button title="Guardar" onPress={() => {}} disabled />);
    expect(screen.getByRole("button", { name: "Guardar" }).props.accessibilityState?.disabled).toBe(true);
  });
});
