import { StyleSheet } from "react-native";
import { colors } from "../../../theme/theme";

export const local = StyleSheet.create({
  multilinea: { minHeight: 100, textAlignVertical: "top" },
  conError: { borderColor: colors.dangerText },
  sinWrap: { flexWrap: "nowrap" },
  campo: { flex: 1 },
  numero: { color: colors.blue, fontWeight: "700" },
});
