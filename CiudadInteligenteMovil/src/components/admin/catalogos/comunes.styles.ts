import { StyleSheet } from "react-native";
import { colors, fontSize } from "../../../theme/theme";

export const local = StyleSheet.create({
  avatar: { backgroundColor: colors.navy, alignItems: "center", justifyContent: "center" },
  iniciales: { color: "white", fontWeight: "700" },
  pastilla: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start" },
  pastillaTexto: { fontSize: fontSize.sm, fontWeight: "700" },
});
