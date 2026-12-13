import { StyleSheet } from "react-native";
import { colors, fontSize } from "../theme/theme";

export const local = StyleSheet.create({
  barra: { paddingBottom: 6, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 10 },
  texto: { color: "white", flex: 1, fontSize: fontSize.base },
  boton: { backgroundColor: "white", borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 },
  botonTexto: { color: colors.navy, fontWeight: "700", fontSize: fontSize.sm },
});
