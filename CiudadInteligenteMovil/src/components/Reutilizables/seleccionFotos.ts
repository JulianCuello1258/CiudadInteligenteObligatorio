import * as ImagePicker from "expo-image-picker";
import { FotoLocal } from "../../services/api";
import { permisoCamara } from "./permisos";

// Abre la cámara o la galería y devuelve las fotos elegidas, o un mensaje de error.
// Devuelve null si el usuario cancela.
export async function elegirFotos(
  origen: "camara" | "galeria",
  actuales: FotoLocal[],
  maxFotos: number | null,
  maxTamanio: number
): Promise<{ fotos: FotoLocal[] } | { error: string } | null> {
  if (maxFotos != null && actuales.length >= maxFotos) return { error: `Solo se permiten hasta ${maxFotos} fotos.` };
  // La galería usa el selector de fotos del sistema, que no necesita permiso (clase de permisos).
  if (origen === "camara") {
    const sinPermiso = await permisoCamara();
    if (sinPermiso) return { error: sinPermiso };
  }
  const r =
    origen === "camara"
      ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 0.7,
          allowsMultipleSelection: maxFotos == null || maxFotos > 1,
          selectionLimit: maxFotos == null ? 0 : maxFotos - actuales.length,
        });
  if (r.canceled) return null;
  const nuevas: FotoLocal[] = [];
  for (const a of r.assets) {
    if (a.fileSize && a.fileSize > maxTamanio) {
      return { error: `${a.fileName ?? "La foto"}: supera el tamaño máximo (${maxTamanio / 1024 / 1024} MB).` };
    }
    nuevas.push({ uri: a.uri, nombre: a.fileName || `foto_${Date.now()}.jpg`, tipo: a.mimeType || "image/jpeg" });
  }
  const todas = [...actuales, ...nuevas];
  if (maxFotos != null && todas.length > maxFotos) return { error: `Solo se permiten hasta ${maxFotos} fotos.` };
  return { fotos: todas };
}
