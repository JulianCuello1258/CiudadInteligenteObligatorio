import { describe, expect, it } from "@jest/globals";
import { borrarFotos, guardarFotos } from "../colaArchivos";

const foto = { uri: "file:///cache/ImagePicker/abc.jpg", nombre: "abc.jpg", tipo: "image/jpeg" };

describe("guardarFotos", () => {
  it("copia la foto a la carpeta de documentos y conserva nombre y tipo", () => {
    const [copia] = guardarFotos([foto]);
    expect(copia.uri).toMatch(/^file:\/\/\/documentos\/.+-abc\.jpg$/);
    expect(copia.nombre).toBe("abc.jpg");
    expect(copia.tipo).toBe("image/jpeg");
  });

  it("no vuelve a copiar una foto que ya está en documentos", () => {
    const [copia] = guardarFotos([foto]);
    expect(guardarFotos([copia])[0]).toBe(copia);
  });
});

describe("borrarFotos", () => {
  it("no falla con fotos de otras carpetas", () => {
    expect(() => borrarFotos([foto])).not.toThrow();
  });
});
