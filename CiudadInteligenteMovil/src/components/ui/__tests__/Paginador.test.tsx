import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Paginador } from "../Paginador";

describe("Paginador", () => {
  it("no se muestra si hay una sola página", async () => {
    await render(<Paginador pagina={1} totalPaginas={1} onCambiar={() => {}} />);
    expect(screen.toJSON()).toBeNull();
  });

  it("en la primera página, Anterior está deshabilitado", async () => {
    const onCambiar = jest.fn();
    await render(<Paginador pagina={1} totalPaginas={3} onCambiar={onCambiar} />);
    expect(screen.getByText("Página 1 de 3")).toBeTruthy();
    fireEvent.press(screen.getByRole("button", { name: "Anterior" }));
    expect(onCambiar).not.toHaveBeenCalled();
  });

  it("en la última página, Siguiente está deshabilitado", async () => {
    const onCambiar = jest.fn();
    await render(<Paginador pagina={3} totalPaginas={3} onCambiar={onCambiar} />);
    fireEvent.press(screen.getByRole("button", { name: "Siguiente" }));
    expect(onCambiar).not.toHaveBeenCalled();
  });

  it("en el medio, Anterior y Siguiente piden la página vecina", async () => {
    const onCambiar = jest.fn();
    await render(<Paginador pagina={2} totalPaginas={3} onCambiar={onCambiar} />);
    fireEvent.press(screen.getByRole("button", { name: "Anterior" }));
    fireEvent.press(screen.getByRole("button", { name: "Siguiente" }));
    expect(onCambiar).toHaveBeenNthCalledWith(1, 1);
    expect(onCambiar).toHaveBeenNthCalledWith(2, 3);
  });
});
