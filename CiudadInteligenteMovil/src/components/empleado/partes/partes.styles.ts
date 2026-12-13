import { StyleSheet } from "react-native";
import { colors } from "../../../theme/theme";

export const local = StyleSheet.create({
  fila: { justifyContent: "space-between", flexWrap: "nowrap" },
  titulo: { flexShrink: 1 },
  avance: { gap: 4, paddingVertical: 10, paddingLeft: 10, borderLeftWidth: 3, borderLeftColor: colors.border },
  informe: { borderLeftColor: colors.gold },
  vieja: { opacity: 0.6 },
  corregir: { color: colors.blue, fontWeight: "600" },
  negrita: { fontWeight: "700" },
  galeria: { marginTop: 6 },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  iniciales: { color: "white", fontSize: 12, fontWeight: "700" },
  recursos: { gap: 4 },
  entrada: { gap: 4, borderLeftWidth: 2, borderLeftColor: colors.border, paddingLeft: 10 },
});
