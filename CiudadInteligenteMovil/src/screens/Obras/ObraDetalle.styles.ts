import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const estilos = StyleSheet.create({
  filaNoWrap: { flexWrap: "nowrap" },
  filaEntre: { justifyContent: "space-between" },
  mitad: { flex: 1 },
  datos: { gap: 2 },
  bordeDorado: { borderTopWidth: 4, borderTopColor: colors.gold },
  enlace: { color: colors.blue, fontWeight: "700" },
  historialItem: { borderLeftWidth: 3, borderLeftColor: colors.sky, paddingLeft: 10, gap: 2 },
});
