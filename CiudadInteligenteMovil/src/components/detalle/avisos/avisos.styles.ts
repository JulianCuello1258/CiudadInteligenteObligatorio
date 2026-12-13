import { StyleSheet } from "react-native";
import { colors } from "../../../theme/theme";

export const local = StyleSheet.create({
  duplicado: { backgroundColor: colors.infoBg, borderColor: colors.infoBorder },
  sinWrap: { flexWrap: "nowrap" },
  boton: { flex: 1 },
  alFinal: { justifyContent: "flex-end" },
});
