import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/theme";
import { styles } from "../../styles/globalStyles";
import { Card } from "./Card";

const local = StyleSheet.create({
  cargando: { padding: 24, alignItems: "center", gap: 8 },
  vacio: { alignItems: "center" },
  centrado: { textAlign: "center" },
});

// ---------- Cargando / vacío ----------
export function Cargando({ texto = "Cargando..." }: { texto?: string }) {
  return (
    <View style={local.cargando}>
      <ActivityIndicator color={colors.navy} />
      <Text style={styles.sub}>{texto}</Text>
    </View>
  );
}

export function Vacio({ titulo, texto, children }: { titulo: string; texto?: string; children?: React.ReactNode }) {
  return (
    <Card style={local.vacio}>
      <Text style={styles.h2}>{titulo}</Text>
      {texto ? <Text style={[styles.sub, local.centrado]}>{texto}</Text> : null}
      {children}
    </Card>
  );
}
