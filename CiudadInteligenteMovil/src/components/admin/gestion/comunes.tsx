// Piezas compartidas por las pantallas de gestión del administrador
// (Gestión de Reportes, Asignar, Estadísticas y Auditoría).
import React from "react";
import { Pressable, Text, View } from "react-native";
import { iniciales } from "../../../constants/catalogos";
import { DatoEstadisticoDto } from "../../../types";
import { colors, styles } from "../../ui";

// ---------- Fechas escritas a mano (reemplazan a <input type="date">) ----------
// Devuelve un mensaje de error si el texto no es una fecha "AAAA-MM-DD" válida; null si está vacío o es correcto.
export function errorFecha(texto: string): string | null {
  const t = texto.trim();
  if (!t) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return "Usa el formato AAAA-MM-DD.";
  const [a, m, d] = t.split("-").map(Number);
  const fecha = new Date(a, m - 1, d);
  if (fecha.getFullYear() !== a || fecha.getMonth() !== m - 1 || fecha.getDate() !== d) return "La fecha no es válida.";
  return null;
}

// Texto -> valor para la API (null si está vacío o mal escrito)
export const fechaOVacio = (texto: string) => (texto.trim() && !errorFecha(texto) ? texto.trim() : null);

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
    <View
      style={{
        flexBasis: "47%",
        flexGrow: 1,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderLeftWidth: 4,
        borderLeftColor: bordeStat[tipo],
        borderRadius: 6,
        padding: 12,
        gap: 2,
      }}
    >
      <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5, color: colors.muted }}>{label}</Text>
      <Text style={{ fontSize: 24, fontWeight: "700", color: colors.navyDark }}>
        {valor}
        {sufijo ? <Text style={{ fontSize: 14, fontWeight: "400" }}> {sufijo}</Text> : null}
      </Text>
    </View>
  );
}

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
          <View key={dato.nombre} style={[styles.row, { flexWrap: "nowrap" }]}>
            <Text style={[styles.text, { flex: 1 }]}>{dato.nombre}</Text>
            <Text style={[styles.bold, { minWidth: 32, textAlign: "right" }]}>{dato.cantidad}</Text>
            <View style={{ width: "40%", height: 8, backgroundColor: "#eef2f6", borderRadius: 2, overflow: "hidden" }}>
              <View style={{ width: `${porcentaje(datos, dato.cantidad)}%`, height: "100%", backgroundColor: colors.navy }} />
            </View>
          </View>
        ))
      )}
    </View>
  );
}

// ---------- Avatar con iniciales (inst-avatar-sm) ----------
export function Avatar({ nombre }: { nombre: string }) {
  return (
    <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: "white", fontSize: 12, fontWeight: "700" }}>{iniciales(nombre)}</Text>
    </View>
  );
}

// ---------- Botón de opción única (radio "Líder") ----------
export function Radio({ label, value, onPress }: { label: string; value: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: value }} style={[styles.row, { flexWrap: "nowrap", gap: 6 }]}>
      <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.navy, alignItems: "center", justifyContent: "center" }}>
        {value ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.navy }} /> : null}
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}
