import React from "react";
import { Text, View } from "react-native";
import { styles } from "../../ui";
import { local } from "./partes.styles";

// Cabecera de una tarjeta (inst-card-header): título a la izquierda y algo a la derecha
export function CabeceraCard({ titulo, derecha }: { titulo: string; derecha?: React.ReactNode }) {
  return (
    <View style={[styles.row, local.fila]}>
      <Text style={[styles.h2, local.titulo]}>{titulo}</Text>
      {typeof derecha === "string" || typeof derecha === "number" ? <Text style={styles.small}>{derecha}</Text> : derecha}
    </View>
  );
}
