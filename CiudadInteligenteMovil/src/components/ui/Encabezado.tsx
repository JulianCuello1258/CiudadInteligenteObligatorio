import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { styles } from "../../styles/globalStyles";

const local = StyleSheet.create({ contenedor: { gap: 4 } });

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
