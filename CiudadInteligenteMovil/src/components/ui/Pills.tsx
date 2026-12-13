import React from "react";
import { Text, View } from "react-native";
import { slug } from "../../constants/catalogos";
import { colors } from "../../theme/theme";
import { styles } from "../../styles/globalStyles";
import { coloresEstado, coloresPrioridad } from "./coloresEstado";
import { local } from "./Pills.styles";

// ---------- Etiquetas de estado / prioridad ----------
export function EstadoPill({ estado }: { estado?: string | null }) {
  const c = coloresEstado[slug(estado)] ?? [colors.neutralBg, colors.muted, colors.neutralBorder];
  return (
    <View style={[local.pill, { backgroundColor: c[0], borderColor: c[2] }]}>
      <Text style={[local.pillTexto, { color: c[1] }]}>{estado || "-"}</Text>
    </View>
  );
}

export function ActivoPill({ activo }: { activo: boolean }) {
  return <EstadoPill estado={activo ? "Activo" : "Inactivo"} />;
}

export function PrioridadTag({ prioridad }: { prioridad?: string | null }) {
  if (!prioridad) return <Text style={[styles.small, local.sinAsignar]}>Sin asignar</Text>;
  const c = coloresPrioridad[slug(prioridad)] ?? [colors.muted, colors.muted];
  return (
    <View style={[styles.row, local.prioridadFila]}>
      <View style={[local.punto, { backgroundColor: c[1] }]} />
      <Text style={[local.prioridadTexto, { color: c[0] }]}>{prioridad}</Text>
    </View>
  );
}

// Etiqueta chica (inst-tag de la web): "Eres el líder", "Reabierto", "Verificada"...
export function Tag({ texto, tipo = "info" }: { texto: string; tipo?: "ok" | "warn" | "gold" | "info" | "danger" }) {
  const c = {
    ok: [colors.successBg, colors.successText],
    warn: [colors.warnBg, colors.warnText],
    gold: [colors.goldBg, colors.warnText],
    info: [colors.infoBg, colors.navy],
    danger: [colors.dangerBg, colors.dangerText],
  }[tipo];
  return (
    <View style={[local.tag, { backgroundColor: c[0] }]}>
      <Text style={[local.tagTexto, { color: c[1] }]}>{texto}</Text>
    </View>
  );
}
