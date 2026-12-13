import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const estilos = StyleSheet.create({
  bordeDorado: { borderTopWidth: 4, borderTopColor: colors.gold },
  filaNoWrap: { flexWrap: "nowrap" },
  mitad: { flex: 1 },
  enlace: { color: colors.blue, fontWeight: "700" },
});
