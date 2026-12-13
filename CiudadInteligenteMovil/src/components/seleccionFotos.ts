import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { FotoLocal } from "../services/api";
import { permisoCamara } from "./permisos";

// Presentación de Hardware (optimización para trabajar sin conexión): la foto de la cámara pesa
// varios MB; achicada a 1920 px y JPEG al 80 % queda en unos 300 KB. La copia nueva no lleva EXIF.
const LADO_MAX = 1920;

const nombreJpg = (nombre: string | null | undefined) => `${(nombre || `foto_${Date.now()}`).replace(/\.[^.]+$/, "")}.jpg`;

// Devuelve la foto achicada con su tamaño en bytes (ImagePicker a veces no informa fileSize)
export async function optimizarFoto(a: ImagePicker.ImagePickerAsset): Promise<FotoLocal & { tamanio: number }> {
  const ctx = ImageManipulator.manipulate(a.uri);
  if (Math.max(a.width, a.height) > LADO_MAX) ctx.resize(a.width >= a.height ? { width: LADO_MAX } : { height: LADO_MAX });
  const imagen = await ctx.renderAsync();
  const { uri } = await imagen.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
  return { uri, nombre: nombreJpg(a.fileName), tipo: "image/jpeg", tamanio: new File(uri).size };
}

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
      ? await ImagePicker.launchCameraAsync({ quality: 1 })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 1,
          allowsMultipleSelection: maxFotos == null || maxFotos > 1,
          selectionLimit: maxFotos == null ? 0 : maxFotos - actuales.length,
        });
  if (r.canceled) return null;
  const nuevas: FotoLocal[] = [];
  for (const a of r.assets) {
    const { tamanio, ...foto } = await optimizarFoto(a);
    if (tamanio > maxTamanio) {
      return { error: `${foto.nombre}: supera el tamaño máximo (${maxTamanio / 1024 / 1024} MB).` };
    }
    nuevas.push(foto);
  }
  const todas = [...actuales, ...nuevas];
  if (maxFotos != null && todas.length > maxFotos) return { error: `Solo se permiten hasta ${maxFotos} fotos.` };
  return { fotos: todas };
}
