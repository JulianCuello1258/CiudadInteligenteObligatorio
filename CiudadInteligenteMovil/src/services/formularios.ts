// Utilidades para armar formularios multipart y query strings.
import { File } from "expo-file-system";
// Foto elegida con expo-image-picker (cámara o galería)
export type FotoLocal = { uri: string; nombre: string; tipo: string };

// Parte de archivo para el FormData. En este SDK el fetch global es el de Expo (expo/fetch), que no
// acepta el { uri, name, type } de React Native ("Unsupported FormDataPart implementation"): pide un
// objeto con name, type y bytes(). Los bytes se leen del archivo con expo-file-system.
type ArchivoExpo = { name: string; type: string; bytes: () => Promise<Uint8Array> };

// Agrega las fotos al formulario, todas con el nombre de campo indicado (la API usa "fotos")
export function agregarFotos(form: FormData, fotos: FotoLocal[], campo = "fotos") {
  for (const f of fotos) {
    const archivo: ArchivoExpo = { name: f.nombre, type: f.tipo, bytes: () => new File(f.uri).bytes() };
    form.append(campo, archivo as unknown as Blob); // cast acotado: el fetch de Expo lee name, type y bytes()
  }
}

// Arma el query string ignorando valores vacíos
export function query(params: Record<string, string | number | boolean | null | undefined>) {
  const partes = Object.entries(params)
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`);
  return partes.length ? "?" + partes.join("&") : "";
}
