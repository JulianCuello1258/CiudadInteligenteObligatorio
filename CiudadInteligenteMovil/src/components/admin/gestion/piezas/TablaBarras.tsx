import React from "react";
import { Text, View } from "react-native";
import { DatoEstadisticoDto } from "../../../../types";
import { styles } from "../../../ui";
import { local } from "./piezas.styles";

// ---------- Tabla con barras horizontales (inst-bar-track / inst-bar-fill) ----------
// Qué porcentaje del total representa una cantidad (para el ancho de la barra)
function porcentaje(lista: DatoEstadisticoDto[], cantidad: number) {
  const total = lista.reduce((s, d) => s + d.cantidad, 0);
  return total === 0 ? 0 : Math.round((cantidad * 100) / total);
}

export function TablaBarras({ titulo, datos }: { titulo: string; datos: DatoEstadisticoDto[] }) {
  const ordenados = [...datos].sort((a, b) => b.cantidad - a.cantidad);
  return (
    <View style={styles.card}>
      <Text style={styles.h2}>{titulo}</Text>
      {ordenados.length === 0 ? (
        <Text style={styles.sub}>Sin datos.</Text>
      ) : (
        ordenados.map((dato) => (
          <View key={dato.nombre} style={[styles.row, local.sinWrap]}>
            <Text style={[styles.text, local.nombre]}>{dato.nombre}</Text>
            <Text style={[styles.bold, local.cantidad]}>{dato.cantidad}</Text>
            <View style={local.pista}>
              <View style={[local.barra, { width: `${porcentaje(datos, dato.cantidad)}%` }]} />
            </View>
          </View>
        ))
      )}
    </View>
  );
}
