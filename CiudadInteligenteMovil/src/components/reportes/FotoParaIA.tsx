// Elegir UNA foto para que la analice la IA (equivale al <InputFile> de "Completar con una foto" en CrearReporte.razor).
// A diferencia de AltaFotos, no valida el tamaño: la foto se manda igual a la IA y la pantalla decide
// si también se guarda en el reporte (hasta 10 MB). Devuelve también el tamaño en bytes.
import { useState } from "react";
import { Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { FotoLocal } from "../../services/api";
import { MenuFotos, OrigenFoto, styles } from "../ui";
import { local } from "./FotoParaIA.styles";
import { permisoCamara } from "..";
import { calidadCaptura, optimizarFoto } from "../seleccionFotos";

export type FotoElegida = FotoLocal & { tamanio: number | null };

export function FotoParaIA({ onElegida, disabled = false }: { onElegida: (foto: FotoElegida) => void; disabled?: boolean }) {
  const [error, setError] = useState<string | null>(null);

  async function elegir(origen: OrigenFoto) {
    setError(null);
    // La galería usa el selector de fotos del sistema, que no necesita permiso.
    if (origen === "camara") {
      const sinPermiso = await permisoCamara();
      if (sinPermiso) {
        setError(sinPermiso);
        return;
      }
    }
    const r =
      origen === "camara"
        ? await ImagePicker.launchCameraAsync({ quality: calidadCaptura() })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: calidadCaptura() });
    if (r.canceled || r.assets.length === 0) return;
    // Achicada como las demás fotos (seleccionFotos.ts): la IA y la subida reciben la misma
    onElegida(await optimizarFoto(r.assets[0]));
  }

  return (
    <View style={local.contenedor}>
      <MenuFotos titulo="📷 Subir imagen" disabled={disabled} onElegir={elegir} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}
