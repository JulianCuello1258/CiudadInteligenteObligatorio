// StyleSheet compartido por las pantallas y los componentes.
import { StyleSheet } from "react-native";
import { colors } from "../theme/theme";

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  // Cabecera de una FlatList: mismo espacio entre bloques que content
  listaCabecera: { gap: 14 },
  kicker: { fontSize: 12, fontWeight: "700", color: colors.goldText, textTransform: "uppercase", letterSpacing: 1 },
  title: { fontSize: 24, fontWeight: "700", color: colors.navy },
  h2: { fontSize: 18, fontWeight: "700", color: colors.navy },
  sub: { fontSize: 15, color: colors.muted, lineHeight: 21 },
  text: { fontSize: 15, color: colors.text, lineHeight: 21 },
  small: { fontSize: 13, color: colors.muted },
  bold: { fontWeight: "700", color: colors.text },
  card: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: { fontSize: 14, color: colors.text, fontWeight: "600" },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
  },
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap", alignItems: "center" },
  btn: {
    backgroundColor: colors.navy,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 48, // blanco táctil de 48 dp (presentación Mobile UX/UI, "Tacto, gestos y respuesta")
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: { color: "white", fontWeight: "600", fontSize: 15 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.chipBg,
    minHeight: 48,
    justifyContent: "center",
  },
  chipSelected: { backgroundColor: colors.navy },
  error: { color: colors.dangerText, fontSize: 13 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
});
