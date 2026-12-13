import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { colors } from "../../theme/theme";
import { styles } from "../../styles/globalStyles";
import { local } from "./Select.styles";

// ---------- Selector de opciones con chips (reemplaza a <select>) ----------
export function Select<T extends string | number>({
  label,
  items,
  value,
  onChange,
  vacio,
  error,
}: {
  label?: string;
  items: { value: T; label: string }[];
  value: T | null | undefined;
  onChange: (v: T | null) => void;
  vacio?: string; // texto de la opción "sin seleccionar" (si no se pasa, no aparece)
  error?: string | null;
}) {
  const opciones: { value: T | null; label: string }[] = vacio ? [{ value: null, label: vacio }, ...items] : items;
  return (
    <View style={local.contenedor}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[styles.row, local.sinWrap]}>
          {opciones.map((o) => {
            const sel = (value ?? null) === o.value;
            return (
              <Pressable key={String(o.value)} onPress={() => onChange(o.value)} style={[styles.chip, sel && styles.chipSelected]}>
                <Text style={[local.chipTexto, { color: sel ? "white" : colors.navy }]}>{o.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

// Lista de strings -> items de Select
export const opciones = (lista: string[]) => lista.map((x) => ({ value: x, label: x }));
