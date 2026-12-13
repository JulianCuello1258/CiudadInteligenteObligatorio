// Tarjeta con encabezado (inst-card + inst-card-header de la web), usada por todas las secciones del detalle.
import React from "react";
import { Text, View, ViewStyle } from "react-native";
import { Card, colors, styles } from "../ui";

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
    <Card style={{ ...(acento ? { borderTopWidth: 3, borderTopColor: colors.gold } : {}), ...style }}>
      <View style={[styles.row, { justifyContent: "space-between" }]}>
        <Text style={[styles.h2, { flexShrink: 1 }]}>{titulo}</Text>
        {contador !== undefined ? <Text style={styles.small}>{contador}</Text> : null}
        {extra}
      </View>
      <View style={styles.divider} />
      {children}
    </Card>
  );
}

// Bloque de un ítem dentro de una sección (inst-avance / inst-respuesta de la web)
export function Item({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View
      style={{
        backgroundColor: colors.surfaceAlt,
        borderLeftWidth: 3,
        borderLeftColor: colors.border,
        borderRadius: 6,
        padding: 10,
        gap: 4,
        ...style,
      }}
    >
      {children}
    </View>
  );
}
