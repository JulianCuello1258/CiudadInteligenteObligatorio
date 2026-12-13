import { StyleSheet } from "react-native";
import { colors } from "../../../../theme/theme";

export const local = StyleSheet.create({
  indicador: {
    flexBasis: "47%",
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderRadius: 6,
    padding: 12,
    gap: 2,
  },
  indicadorLabel: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5, color: colors.muted },
  indicadorValor: { fontSize: 24, fontWeight: "700", color: colors.navyDark },
  sufijo: { fontSize: 14, fontWeight: "400" },
  sinWrap: { flexWrap: "nowrap" },
  nombre: { flex: 1 },
  cantidad: { minWidth: 32, textAlign: "right" },
  pista: { width: "40%", height: 8, backgroundColor: colors.pista, borderRadius: 2, overflow: "hidden" },
  barra: { height: "100%", backgroundColor: colors.navy },
  avatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center" },
  iniciales: { color: "white", fontSize: 12, fontWeight: "700" },
  radioFila: { flexWrap: "nowrap", gap: 6, minHeight: 48 }, // toda la fila es el área táctil de 48 dp
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.navy, alignItems: "center", justifyContent: "center" },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.navy },
});
