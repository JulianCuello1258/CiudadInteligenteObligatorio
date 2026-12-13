import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { MenuFotos } from "../MenuFotos";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe("MenuFotos", () => {
  it("abre el menú con Cámara y Galería al tocar Subir imágenes", async () => {
    await render(<MenuFotos onElegir={() => {}} />);
    expect(screen.queryByRole("button", { name: "📷 Cámara" })).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "📷 Subir imágenes" }));
    expect(screen.getByRole("button", { name: "📷 Cámara" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "🖼 Galería" })).toBeTruthy();
  });

  it("elegir Galería llama onElegir y cierra el menú", async () => {
    const onElegir = jest.fn();
    await render(<MenuFotos onElegir={onElegir} />);
    await fireEvent.press(screen.getByRole("button", { name: "📷 Subir imágenes" }));
    await fireEvent.press(screen.getByRole("button", { name: "🖼 Galería" }));
    expect(onElegir).toHaveBeenCalledWith("galeria");
    expect(screen.queryByRole("button", { name: "🖼 Galería" })).toBeNull();
  });

  it("Cancelar cierra sin elegir", async () => {
    const onElegir = jest.fn();
    await render(<MenuFotos onElegir={onElegir} />);
    await fireEvent.press(screen.getByRole("button", { name: "📷 Subir imágenes" }));
    await fireEvent.press(screen.getByRole("button", { name: "Cancelar" }));
    expect(onElegir).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "📷 Cámara" })).toBeNull();
  });
});
