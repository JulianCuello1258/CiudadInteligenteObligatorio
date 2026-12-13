// Utilidades para armar formularios multipart y query strings.
// Foto elegida con expo-image-picker (cámara o galería)
export type FotoLocal = { uri: string; nombre: string; tipo: string };

// Archivo de FormData tal como lo espera React Native (el tipo Blob de TypeScript no lo contempla)
type ArchivoRN = { uri: string; name: string; type: string };

// Agrega las fotos al formulario, todas con el nombre de campo indicado (la API usa "fotos")
export function agregarFotos(form: FormData, fotos: FotoLocal[], campo = "fotos") {
  for (const f of fotos) {
    // En React Native un archivo de FormData se manda como { uri, name, type }
    const archivo: ArchivoRN = { uri: f.uri, name: f.nombre, type: f.tipo };
    form.append(campo, archivo as unknown as Blob); // cast acotado: RN acepta { uri, name, type }
  }
}

// Arma el query string ignorando valores vacíos
export function query(params: Record<string, string | number | boolean | null | undefined>) {
  const partes = Object.entries(params)
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`);
  return partes.length ? "?" + partes.join("&") : "";
}
