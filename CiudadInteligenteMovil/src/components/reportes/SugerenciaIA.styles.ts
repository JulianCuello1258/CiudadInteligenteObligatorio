import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../theme/theme";

export const local = StyleSheet.create({
  caja: {
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.chipBg,
  },
});
