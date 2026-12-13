import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const estilos = StyleSheet.create({
  cabecera: { justifyContent: "space-between" },
  izquierda: { gap: 6 },
  datos: { gap: 2 },
  etiqueta: { fontWeight: "700" },
  anterior: { color: colors.muted },
  nuevo: { color: colors.text },
});
