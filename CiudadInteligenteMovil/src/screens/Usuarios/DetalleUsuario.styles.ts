import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const detalleStyles = StyleSheet.create({
  botones: { flexWrap: "nowrap" },
  boton: { flex: 1 },
  cardDatos: { borderTopWidth: 4, borderTopColor: colors.gold },
  entre: { justifyContent: "space-between" },
  datos: { gap: 2 },
  numero: { color: colors.blue, fontWeight: "700", fontSize: 15 },
});
