import React from "react";
import { Pressable, Text, View } from "react-native";
import { styles } from "../../styles/globalStyles";
import { local } from "./Check.styles";

// ---------- Casilla (checkbox) ----------
export function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable onPress={() => onChange(!value)} style={[styles.row, local.sinWrap]} accessibilityRole="checkbox" accessibilityState={{ checked: value }}>
      <View style={[local.caja, value ? local.marcada : local.vacia]}>
        {value ? <Text style={local.tilde}>✓</Text> : null}
      </View>
      <Text style={[styles.text, local.etiqueta]}>{label}</Text>
    </Pressable>
  );
}
