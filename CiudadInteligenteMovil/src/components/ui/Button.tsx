import React from "react";
import { Pressable, Text, ViewStyle } from "react-native";
import { colors } from "../../theme/theme";
import { styles } from "../../styles/globalStyles";
import { fondoBoton } from "./Button.styles";

type Variante = "primary" | "secondary" | "outline" | "danger";

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: Variante;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const colorTexto = variant === "secondary" ? colors.navy : variant === "outline" ? colors.blue : "white";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.btn, fondoBoton[variant], (disabled || pressed) && { opacity: disabled ? 0.5 : 0.8 }, style]}
    >
      <Text style={[styles.btnText, { color: colorTexto }]}>{title}</Text>
    </Pressable>
  );
}
