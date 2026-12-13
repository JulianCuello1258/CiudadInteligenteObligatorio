import { StyleSheet } from "react-native";
import { colors, fontSize, spacing } from "../../theme/theme";

export const tareaStyles = StyleSheet.create({
  cabecera: { gap: spacing.xs },
  acciones: { gap: spacing.sm },
  dato: { gap: 2 },
  tarjetaOro: { borderTopWidth: 3, borderTopColor: colors.gold },
  enlace: { color: colors.blue, fontSize: fontSize.base },
  sinAsignar: { fontWeight: "600" },
});
