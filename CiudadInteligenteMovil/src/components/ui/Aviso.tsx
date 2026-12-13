import React from "react";
import { Text, View } from "react-native";
import { colors } from "../../theme/theme";
import { Button } from "./Button";
import { local } from "./Aviso.styles";

// ---------- Avisos (alert de bootstrap) ----------
// Si se pasa onReintentar se muestra el botón "Reintentar": la presentación Arquitectura Limpia
// (Cheat Sheet de estados) pide que un error de servidor tenga siempre un botón para reintentar.
export function Aviso({
  tipo = "danger",
  texto,
  onReintentar,
}: {
  tipo?: "danger" | "success" | "warn" | "info";
  texto?: string | null;
  onReintentar?: () => void;
}) {
  if (!texto) return null;
  const c = {
    danger: [colors.dangerBg, colors.dangerText, colors.dangerBorder],
    success: [colors.successBg, colors.successText, colors.successBorder],
    warn: [colors.warnBg, colors.warnText, colors.warnBorder],
    info: [colors.infoBg, colors.navy, colors.infoBorder],
  }[tipo];
  return (
    <View
      accessibilityRole={tipo === "danger" ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      style={[local.caja, { backgroundColor: c[0], borderColor: c[2] }]}
    >
      <Text style={[local.texto, { color: c[1] }]}>{texto}</Text>
      {onReintentar ? <Button title="Reintentar" variant="outline" onPress={onReintentar} /> : null}
    </View>
  );
}
