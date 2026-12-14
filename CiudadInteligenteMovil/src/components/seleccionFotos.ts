import * as ImagePicker from "expo-image-picker";
import { File } from "expo-file-system";
import { requireOptionalNativeModule } from "expo";
import { FotoLocal } from "../services/api";
import { permisoCamara } from "./permisos";

// Presentación de Hardware (optimización para trabajar sin conexión): la foto de la cámara pesa
// varios MB; achicada a 1920 px y JPEG al 80 % queda en unos 300 KB. La copia nueva no lleva EXIF.
const LADO_MAX = 1920;

const nombreJpg = (nombre: string | null | undefined) => `${(nombre || `foto_${Date.now()}`).replace(/\.[^.]+$/, "")}.jpg`;

// expo-image-manipulator es nativo: un development build armado antes de agregarlo no lo trae y
// importarlo rompería la app al abrir. Se carga solo si está; si no, la cámara comprime al 80 % (sin achicar).
type Manipulador = typeof import("expo-image-manipulator");
let manipulador: Manipulador | null | undefined;
function cargarManipulador(): Manipulador | null {
  if (manipulador === undefined) {
    // Se pregunta primero si el módulo nativo está: un require que falla igual mostraría el error en pantalla
    manipulador = requireOptionalNativeModule("ExpoImageManipulator")
      ? // eslint-disable-next-line @typescript-eslint/no-require-imports
        (require("expo-image-manipulator") as Manipulador)
      : null;
  }
  return manipulador;
}

// Calidad para launchCameraAsync / launchImageLibraryAsync: 1 si después se achica, 0.8 si no se puede
export const calidadCaptura = () => (cargarManipulador() ? 1 : 0.8);

// Devuelve la foto achicada con su tamaño en bytes (ImagePicker a veces no informa fileSize)
export async function optimizarFoto(a: ImagePicker.ImagePickerAsset): Promise<FotoLocal & { tamanio: number }> {
  const m = cargarManipulador();
  if (!m) {
    return { uri: a.uri, nombre: a.fileName || `foto_${Date.now()}.jpg`, tipo: a.mimeType || "image/jpeg", tamanio: new File(a.uri).size };
  }
  const { ImageManipulator, SaveFormat } = m;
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
      ? await ImagePicker.launchCameraAsync({ quality: calidadCaptura() })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: calidadCaptura(),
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
