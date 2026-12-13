import React from "react";
import { View, ViewStyle } from "react-native";
import { styles } from "../../styles/globalStyles";

// ---------- Tarjeta ----------
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}
