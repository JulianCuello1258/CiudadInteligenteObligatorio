import React from "react";
import { Text, View } from "react-native";
import { colors } from "../../../../theme/theme";
import { local } from "./piezas.styles";

// ---------- Indicador (inst-stat de la web) ----------
type TipoStat = "normal" | "success" | "warn" | "danger" | "info";
const bordeStat: Record<TipoStat, string> = {
  normal: colors.navy,
  success: "#2f855a",
  warn: colors.gold,
  danger: "#c0392b",
  info: colors.sky,
};

export function Indicador({ label, valor, sufijo, tipo = "normal" }: { label: string; valor: React.ReactNode; sufijo?: string; tipo?: TipoStat }) {
  return (
    <View style={[local.indicador, { borderLeftColor: bordeStat[tipo] }]}>
      <Text style={local.indicadorLabel}>{label}</Text>
      <Text style={local.indicadorValor}>
        {valor}
        {sufijo ? <Text style={local.sufijo}> {sufijo}</Text> : null}
      </Text>
    </View>
  );
}
