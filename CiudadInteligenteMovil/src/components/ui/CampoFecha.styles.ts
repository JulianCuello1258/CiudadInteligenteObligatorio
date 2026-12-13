import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const local = StyleSheet.create({
  contenedor: { gap: 6 },
  fila: { flexDirection: "row", gap: 8, alignItems: "center" },
  boton: { flex: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  conError: { borderColor: colors.dangerText },
  texto: { fontSize: 16, color: colors.text },
  placeholder: { color: colors.placeholder },
  limpiar: { padding: 8, minHeight: 48, justifyContent: "center" },
  limpiarTexto: { color: colors.navy, fontWeight: "700" },
});
