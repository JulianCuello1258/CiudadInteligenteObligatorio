import React from "react";
import { Text, View } from "react-native";
import { local } from "./Encabezado.styles";
import { styles } from "../../styles/globalStyles";

// ---------- Encabezado de página (kicker + título + descripción) ----------
export function Encabezado({ kicker, titulo, descripcion }: { kicker?: string; titulo: string; descripcion?: string }) {
  return (
    <View style={local.contenedor}>
      {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
      <Text style={styles.title}>{titulo}</Text>
      {descripcion ? <Text style={styles.sub}>{descripcion}</Text> : null}
    </View>
  );
}
