import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const local = StyleSheet.create({
  acento: { borderTopWidth: 3, borderTopColor: colors.gold },
  cabecera: { justifyContent: "space-between" },
  titulo: { flexShrink: 1 },
  item: {
    backgroundColor: colors.surfaceAlt,
    borderLeftWidth: 3,
    borderLeftColor: colors.border,
    borderRadius: 6,
    padding: 10,
    gap: 4,
  },
});
