import React from "react";
import { Text } from "react-native";
import { styles } from "../../styles/globalStyles";

// ---------- Dato "etiqueta: valor" ----------
export function Dato({ label, valor }: { label: string; valor?: React.ReactNode }) {
  return (
    <Text style={styles.text}>
      <Text style={styles.bold}>{label}: </Text>
      {valor === undefined || valor === null || valor === "" ? "-" : valor}
    </Text>
  );
}
