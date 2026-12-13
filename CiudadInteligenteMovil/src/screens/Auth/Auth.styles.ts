import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const authStyles = StyleSheet.create({
  centrado: { justifyContent: "center", flexGrow: 1 },
  pie: { textAlign: "center" },
  enlace: { color: colors.blue },
  enlaceNegrita: { color: colors.blue, fontWeight: "700" },
  codigo: { textAlign: "center", fontWeight: "700", letterSpacing: 6 },
});
