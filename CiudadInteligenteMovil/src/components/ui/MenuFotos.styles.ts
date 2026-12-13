import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../theme/theme";

export const local = StyleSheet.create({
  fondo: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.4)" },
  hoja: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  manija: { alignSelf: "center", width: 40, height: 4, borderRadius: radius.pill, backgroundColor: colors.border },
  titulo: { fontSize: 16, fontWeight: "700", color: colors.text },
});
