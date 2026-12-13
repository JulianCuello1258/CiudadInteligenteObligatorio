import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const estilos = StyleSheet.create({
  cabecera: { gap: 14 },
  filaEntre: { justifyContent: "space-between" },
  nombre: { flexShrink: 1 },
  filaNoWrap: { flexWrap: "nowrap" },
  mitad: { flex: 1 },
  datos: { gap: 2 },
  enlace: { color: colors.blue, fontWeight: "700" },
});
