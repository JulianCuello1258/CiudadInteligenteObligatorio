import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const cuentaStyles = StyleSheet.create({
  tarjeta: { alignItems: "center" },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center" },
  iniciales: { color: "white", fontSize: 24, fontWeight: "700" },
});
