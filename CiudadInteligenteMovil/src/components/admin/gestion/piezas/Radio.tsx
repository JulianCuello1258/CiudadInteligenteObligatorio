import React from "react";
import { Pressable, Text, View } from "react-native";
import { styles } from "../../../ui";
import { local } from "./piezas.styles";

// ---------- Botón de opción única (radio "Líder") ----------
export function Radio({ label, value, onPress }: { label: string; value: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: value }} style={[styles.row, local.radioFila]}>
      <View style={local.radio}>
        {value ? <View style={local.punto} /> : null}
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}
