import { StyleSheet } from "react-native";
import { colors } from "../../../theme/theme";

export const local = StyleSheet.create({
  datos: { gap: 2 },
  boton: { flex: 1 },
  entre: { justifyContent: "space-between" },
  numero: { fontWeight: "700", color: colors.blue },
  fila: { gap: 12 },
  sinAsignar: { fontWeight: "600" },
  sinWrap: { flexWrap: "nowrap" },
});
