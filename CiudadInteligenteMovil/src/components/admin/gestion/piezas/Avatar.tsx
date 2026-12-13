import React from "react";
import { Text, View } from "react-native";
import { iniciales } from "../../../../constants/catalogos";
import { local } from "./piezas.styles";

// ---------- Avatar con iniciales (inst-avatar-sm) ----------
export function Avatar({ nombre }: { nombre: string }) {
  return (
    <View style={local.avatar}>
      <Text style={local.iniciales}>{iniciales(nombre)}</Text>
    </View>
  );
}
