import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const local = StyleSheet.create({
  contenedor: { gap: 14 },
  titulo: { marginTop: 8 },
  verificado: { backgroundColor: colors.infoBg, borderColor: colors.infoBorder },
  final: { alignItems: "center" },
  centrado: { textAlign: "center" },
});
