import { StyleSheet } from "react-native";
import { colors, fontSize, radius } from "../../theme/theme";

export const inicioStyles = StyleSheet.create({
  banner: { backgroundColor: colors.navy, borderRadius: radius.lg, padding: 20, gap: 6 },
  bannerTitulo: { color: "white", fontSize: 22, fontWeight: "700" },
  bannerTexto: { color: colors.bannerText, fontSize: fontSize.md },
  paso: { flexDirection: "row", gap: 10 },
  numero: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center" },
  numeroTexto: { color: "white", fontWeight: "700" },
  pasoTexto: { flex: 1 },
});
