import { StyleSheet } from "react-native";
import { spacing } from "../../theme/theme";

export const listaStyles = StyleSheet.create({
  encabezado: { gap: spacing.xs },
  entreExtremos: { justifyContent: "space-between" },
  alFinal: { justifyContent: "flex-end" },
});
