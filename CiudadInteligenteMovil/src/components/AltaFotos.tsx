import React, { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { FotoLocal } from "../services/api";
import { Button } from "./ui/Button";
import { styles } from "../styles/globalStyles";
import { elegirFotos } from "./seleccionFotos";
import { local } from "./AltaFotos.styles";

// ---------------- AltaFotos ----------------
// Deja elegir entre sacar una foto con la cámara o elegirla de la galería (expo-image-picker).
// Valida cantidad y tamaño (5 MB). No sube nada: le pasa a la pantalla la lista con onCambio.
// maxFotos = null -> sin límite de cantidad (avances, informes y solución).
export function AltaFotos({
  fotos,
  onCambio,
  maxFotos = 5,
  maxTamanio = 5 * 1024 * 1024,
}: {
  fotos: FotoLocal[];
  onCambio: (f: FotoLocal[]) => void;
  maxFotos?: number | null;
  maxTamanio?: number;
}) {
  const [error, setError] = useState<string | null>(null);

  async function elegir(origen: "camara" | "galeria") {
    setError(null);
    const r = await elegirFotos(origen, fotos, maxFotos, maxTamanio);
    if (!r) return;
    if ("error" in r) setError(r.error);
    else onCambio(r.fotos);
  }

  return (
    <View style={local.contenedor}>
      <View style={[styles.row, local.sinWrap]}>
        <Button title="📷 Cámara" variant="outline" onPress={() => elegir("camara")} style={local.boton} />
        <Button title="🖼 Galería" variant="outline" onPress={() => elegir("galeria")} style={local.boton} />
      </View>
      <Text style={styles.small}>
        Saca una foto con la cámara o elígela de la galería. {maxFotos != null ? `Hasta ${maxFotos} fotos` : "Fotos"} de máximo{" "}
        {maxTamanio / 1024 / 1024} MB cada una. Quedan &quot;sin verificar&quot; hasta que las revise un administrador.
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {fotos.length > 0 ? (
        <View style={styles.row}>
          {fotos.map((f, i) => (
            <Pressable
              key={f.uri}
              onLongPress={() => onCambio(fotos.filter((_, j) => j !== i))}
              accessibilityRole="imagebutton"
              accessibilityLabel={`Foto ${i + 1} elegida. Mantén apretada para quitarla`}
            >
              <Image source={{ uri: f.uri }} style={local.miniatura} accessible={false} />
            </Pressable>
          ))}
          <Text style={styles.small}>Mantén apretada una foto para quitarla.</Text>
        </View>
      ) : null}
    </View>
  );
}
