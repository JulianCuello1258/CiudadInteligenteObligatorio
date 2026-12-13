// Tarjeta con encabezado (inst-card + inst-card-header de la web), usada por todas las secciones del detalle.
import React from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { Card, styles } from "../ui";
import { local } from "./Seccion.styles";

export function Seccion({
  titulo,
  contador,
  extra,
  acento = false,
  children,
  style,
}: {
  titulo: string;
  contador?: number; // el numerito gris a la derecha del título
  extra?: React.ReactNode; // etiqueta o estado a la derecha del título
  acento?: boolean; // inst-card-accent: borde dorado arriba
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <Card style={StyleSheet.flatten([acento && local.acento, style]) ?? undefined}>
      <View style={[styles.row, local.cabecera]}>
        <Text style={[styles.h2, local.titulo]}>{titulo}</Text>
        {contador !== undefined ? <Text style={styles.small}>{contador}</Text> : null}
        {extra}
      </View>
      <View style={styles.divider} />
      {children}
    </Card>
  );
}

// Bloque de un ítem dentro de una sección (inst-avance / inst-respuesta de la web)
export function Item({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[local.item, style]}>{children}</View>;
}
