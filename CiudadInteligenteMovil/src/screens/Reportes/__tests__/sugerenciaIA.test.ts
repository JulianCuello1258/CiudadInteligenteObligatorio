import { describe, expect, it } from "@jest/globals";
import { aplicarSugerencia, reporteVacio } from "../nuevoReporte.logica";

const escrito = { ...reporteVacio, categoriaId: 1, tipoProblemaId: 2, descripcion: "Lo que escribí" };

describe("aplicarSugerencia", () => {
  it("aplica categoría, tipo y descripción sugeridos", () => {
    const r = aplicarSugerencia(escrito, { categoriaId: 3, tipoProblemaId: 7, descripcion: "Bache" });
    expect(r).toMatchObject({ categoriaId: 3, tipoProblemaId: 7, descripcion: "Bache" });
  });

  it("si solo sugiere la categoría, borra el tipo elegido", () => {
    expect(aplicarSugerencia(escrito, { categoriaId: 3 }).tipoProblemaId).toBe(0);
  });

  it("una descripción vacía no pisa lo escrito", () => {
    expect(aplicarSugerencia(escrito, { descripcion: "  " }).descripcion).toBe("Lo que escribí");
  });

  it("no modifica el reporte original", () => {
    aplicarSugerencia(escrito, { categoriaId: 3 });
    expect(escrito.categoriaId).toBe(1);
  });
});
