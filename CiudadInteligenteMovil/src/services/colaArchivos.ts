// Las fotos de un pendiente se copian a la carpeta de documentos de la app, como en los ejemplos
// de clase09 (cámara local) y clase14 (SIGMA_Integral): la caché de la cámara o de la galería
// la puede limpiar el sistema antes de que vuelva la conexión.
import { File, Paths } from "expo-file-system";
import { FotoLocal } from "./formularios";
import { nuevoUuid } from "../utils/uuid";

const esCopia = (f: FotoLocal) => f.uri.startsWith(Paths.document.uri);

export function guardarFotos(fotos: FotoLocal[]): FotoLocal[] {
  return fotos.map((f) => {
    if (esCopia(f)) return f;
    const copia = new File(Paths.document, `${nuevoUuid()}-${f.nombre}`);
    new File(f.uri).copy(copia);
    return { ...f, uri: copia.uri };
  });
}

// Borra las copias que ya no hacen falta (subidas o descartadas). Las fotos de otras carpetas no se tocan.
export function borrarFotos(fotos: FotoLocal[]) {
  for (const f of fotos.filter(esCopia)) {
    try {
      const archivo = new File(f.uri);
      if (archivo.exists) archivo.delete();
    } catch {
      // Ya no estaba: no hay nada que borrar
    }
  }
}
