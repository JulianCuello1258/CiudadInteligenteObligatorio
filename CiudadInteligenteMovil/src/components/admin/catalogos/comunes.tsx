// Piezas compartidas por las pantallas de catálogos del administrador (obras, recursos y usuarios).
import React from "react";
import { Text, View } from "react-native";
import { aIsoFecha, iniciales } from "../../../constants/catalogos";
import { colors } from "../../ui";

// ---------- Fechas "yyyy-MM-dd" (DateOnly de la API) ----------
// Se formatean a mano: new Date("2026-01-05") se toma como UTC y en Uruguay mostraría el día anterior.
export function fechaDia(iso?: string | null) {
  if (!iso) return "";
  const [a, m, d] = iso.substring(0, 10).split("-");
  return d && m && a ? `${d}/${m}/${a}` : iso;
}

// true si el texto es una fecha real con formato AAAA-MM-DD (reemplaza a <input type="date">)
export function esFechaValida(texto: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [a, m, d] = texto.split("-").map(Number);
  const f = new Date(a, m - 1, d);
  return f.getFullYear() === a && f.getMonth() === m - 1 && f.getDate() === d;
}

// Hoy (o dentro de N meses) en formato yyyy-MM-dd
export function hoyMasMeses(meses = 0) {
  const d = new Date();
  d.setMonth(d.getMonth() + meses);
  return aIsoFecha(d);
}

// ---------- Avatar con iniciales (inst-avatar de la web) ----------
export function Avatar({ nombre, chico = false }: { nombre?: string | null; chico?: boolean }) {
  const tam = chico ? 32 : 42;
  return (
    <View
      style={{
        width: tam,
        height: tam,
        borderRadius: tam / 2,
        backgroundColor: colors.navy,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: "white", fontWeight: "700", fontSize: chico ? 12 : 15 }}>{iniciales(nombre)}</Text>
    </View>
  );
}

// ---------- Pastilla con texto libre (inst-status-pill estado-disponible / estado-en-uso) ----------
export function Pastilla({ texto, tipo }: { texto: string; tipo: "disponible" | "en-uso" }) {
  const c =
    tipo === "disponible"
      ? [colors.successBg, colors.successText, colors.successBorder]
      : ["#e8f4fb", "#075985", "#b6dbf0"];
  return (
    <View
      style={{
        backgroundColor: c[0],
        borderColor: c[2],
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 3,
        alignSelf: "flex-start",
      }}
    >
      <Text style={{ color: c[1], fontSize: 12, fontWeight: "700" }}>{texto}</Text>
    </View>
  );
}
