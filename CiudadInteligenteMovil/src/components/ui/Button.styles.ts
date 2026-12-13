import { ViewStyle } from "react-native";
import { colors } from "../../theme/theme";

export const fondoBoton: Record<"primary" | "secondary" | "outline" | "danger", ViewStyle> = {
  primary: { backgroundColor: colors.navy },
  secondary: { backgroundColor: "#e8eef5" },
  outline: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.blue },
  danger: { backgroundColor: colors.dangerText },
};
