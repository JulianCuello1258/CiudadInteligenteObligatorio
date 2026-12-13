import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const local = StyleSheet.create({
  contenedor: { gap: 6 },
  multilinea: { minHeight: 100, textAlignVertical: "top" },
  conError: { borderColor: colors.dangerText },
});
