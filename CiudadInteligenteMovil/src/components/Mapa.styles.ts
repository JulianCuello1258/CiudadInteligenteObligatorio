import { StyleSheet } from "react-native";
import { colors } from "../theme/theme";

export const local = StyleSheet.create({
  contenedor: { borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: colors.border },
  mapa: { flex: 1 },
  sinMapa: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16, backgroundColor: colors.bg },
  sinMapaTexto: { textAlign: "center", color: colors.muted },
});
