import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const local = StyleSheet.create({
  sinWrap: { flexWrap: "nowrap", minHeight: 48 }, // toda la fila es el área táctil de 48 dp
  caja: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  marcada: { backgroundColor: colors.navy },
  vacia: { backgroundColor: "white" },
  tilde: { color: "white", fontWeight: "700" },
  etiqueta: { flexShrink: 1 },
});
