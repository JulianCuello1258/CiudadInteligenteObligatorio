import { describe, expect, it } from "@jest/globals";
import { aplicarUbicacion, fotoParaGuardar, fotoValidaParaIA, fotosParaSubir, MaxFotos, mensajeError, reporteVacio } from "../nuevoReporteLogica";
import { FotoElegida } from "../../../components/reportes/FotoParaIA";

const foto = (extra: Partial<FotoElegida> = {}): FotoElegida => ({ uri: "file:///a.jpg", nombre: "a.jpg", tipo: "image/jpeg", tamanio: 1000, ...extra });

describe("fotos para la IA y para guardar", () => {
  it("la IA solo acepta JPG, PNG o WEBP de hasta 10 MB", () => {
    expect(fotoValidaParaIA(foto())).toBe(true);
    expect(fotoValidaParaIA(foto({ tipo: "image/png", tamanio: null }))).toBe(true);
    expect(fotoValidaParaIA(foto({ tipo: "image/gif" }))).toBe(false);
    expect(fotoValidaParaIA(foto({ tamanio: 10 * 1024 * 1024 + 1 }))).toBe(false);
  });

  it("para guardar sirve cualquier imagen de hasta 10 MB", () => {
    const f = foto({ tamanio: 4 * 1024 * 1024 });
    expect(fotoParaGuardar(f)).toBe(f);
    expect(fotoParaGuardar(foto({ tipo: "video/mp4" }))).toBeNull();
    expect(fotoParaGuardar(foto({ tamanio: 11 * 1024 * 1024 }))).toBeNull();
  });
});

describe("fotosParaSubir", () => {
  const f1 = { uri: "u1", nombre: "1.jpg", tipo: "image/jpeg" };

  it("agrega la foto de la IA al principio si no está repetida", () => {
    const ia = foto({ uri: "u2", nombre: "2.jpg" });
    expect(fotosParaSubir([f1], ia).map((f) => f.nombre)).toEqual(["2.jpg", "1.jpg"]);
  });

  it("no la duplica y respeta el máximo de fotos", () => {
    expect(fotosParaSubir([f1], foto({ uri: "u1", nombre: "x.jpg" }))).toHaveLength(1);
    const llena = Array.from({ length: MaxFotos }, (_, i) => ({ uri: `u${i}`, nombre: `${i}.jpg`, tipo: "image/jpeg" }));
    expect(fotosParaSubir(llena, foto({ uri: "nueva", nombre: "n.jpg" }))).toHaveLength(MaxFotos);
  });

  it("sin foto de la IA devuelve una copia de las fotos", () => {
    const lista = [f1];
    const res = fotosParaSubir(lista, null);
    expect(res).toEqual(lista);
    expect(res).not.toBe(lista);
  });
});

describe("aplicarUbicacion y mensajeError", () => {
  it("guarda coordenadas y la dirección solo si no está vacía, recortada a 200", () => {
    expect(aplicarUbicacion(1, 2, "  ")).toEqual({ latitud: 1, longitud: 2 });
    expect(aplicarUbicacion(1, 2, "Calle")).toEqual({ latitud: 1, longitud: 2, direccion: "Calle" });
    expect(aplicarUbicacion(1, 2, "a".repeat(250)).direccion).toHaveLength(200);
  });

  it("explica si el reporte se creó pero fallaron las fotos", () => {
    expect(mensajeError(null, null)).toBe("No se pudo crear el reporte. Prueba de nuevo.");
    expect(mensajeError(null, "Error API")).toBe("Error API");
    expect(mensajeError(9, null)).toBe("El reporte se creó (N° 9), pero no se pudieron subir las fotos.");
    expect(mensajeError(9, "timeout")).toContain("timeout");
  });

  it("el reporte vacío arranca sin coordenadas", () => {
    expect(reporteVacio.latitud).toBeNull();
    expect(reporteVacio.longitud).toBeNull();
  });
});
