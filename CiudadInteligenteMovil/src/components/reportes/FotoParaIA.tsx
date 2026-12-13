// Elegir UNA foto para que la analice la IA (equivale al <InputFile> de "Completar con una foto" en CrearReporte.razor).
// A diferencia de AltaFotos, no valida el tamaño: la foto se manda igual a la IA y la pantalla decide
// si también se guarda en el reporte (hasta 5 MB). Devuelve también el tamaño en bytes (si se conoce).
import { useState } from "react";
import { Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { FotoLocal } from "../../services/api";
import { Button, styles } from "../ui";
import { local } from "./FotoParaIA.styles";
import { permisoCamara } from "../Reutilizables";

export type FotoElegida = FotoLocal & { tamanio: number | null };

export function FotoParaIA({ onElegida, disabled = false }: { onElegida: (foto: FotoElegida) => void; disabled?: boolean }) {
  const [error, setError] = useState<string | null>(null);

  async function elegir(origen: "camara" | "galeria") {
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
        ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7 });
    if (r.canceled || r.assets.length === 0) return;
    const a = r.assets[0];
    onElegida({
      uri: a.uri,
      nombre: a.fileName || `foto_${Date.now()}.jpg`,
      tipo: a.mimeType || "image/jpeg",
      tamanio: a.fileSize ?? null,
    });
  }

  return (
    <View style={local.contenedor}>
      <View style={[styles.row, local.fila]}>
        <Button title="📷 Cámara" variant="outline" disabled={disabled} onPress={() => elegir("camara")} style={local.boton} />
        <Button title="🖼 Galería" variant="outline" disabled={disabled} onPress={() => elegir("galeria")} style={local.boton} />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}
