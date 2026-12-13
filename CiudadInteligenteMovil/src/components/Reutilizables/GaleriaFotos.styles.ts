import { StyleSheet } from "react-native";
import { colors } from "../../theme/theme";

export const local = StyleSheet.create({
  contenedor: { gap: 8 },
  item: { width: 150, gap: 4 },
  imagen: { width: 150, height: 110, borderRadius: 8, backgroundColor: colors.border },
});
