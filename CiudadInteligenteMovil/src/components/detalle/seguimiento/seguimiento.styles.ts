import { StyleSheet } from "react-native";
import { colors } from "../../../theme/theme";

export const local = StyleSheet.create({
  informe: { borderLeftColor: colors.gold },
  vieja: { opacity: 0.6 },
  negrita: { fontWeight: "700" },
  enlace: { color: colors.blue, fontWeight: "700", textDecorationLine: "underline" },
  encoge: { flexShrink: 1 },
  empleados: { gap: 8 },
  recursos: { gap: 2 },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  iniciales: { color: "white", fontSize: 11, fontWeight: "700" },
  entrada: { borderLeftWidth: 2, borderLeftColor: colors.sky, paddingLeft: 10, gap: 4 },
});
