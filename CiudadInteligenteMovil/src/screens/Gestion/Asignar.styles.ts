import { StyleSheet } from "react-native";
import { colors, radius } from "../../theme/theme";

export const asignarStyles = StyleSheet.create({
  entre: { justifyContent: "space-between" },
  estados: { gap: 16 },
  estado: { gap: 6 },
  semibold: { fontWeight: "600" },
  aviso: { gap: 8 },
  opcion: { gap: 8, padding: 10, borderRadius: radius.md, borderWidth: 1 },
  opcionRecurso: { flexWrap: "nowrap", justifyContent: "space-between", padding: 10, borderRadius: radius.md, borderWidth: 1 },
  fila: { flexWrap: "nowrap", minHeight: 48 },
  flex: { flex: 1 },
  cargo: { marginLeft: 30 },
  botones: { flexWrap: "nowrap" },
  boton: { flex: 1 },
});

// Colores de una opción elegida o no (valores dinámicos)
export const colorOpcion = (elegido: boolean) => ({
  borderColor: elegido ? colors.navy : colors.border,
  backgroundColor: elegido ? colors.infoBg : colors.surface,
});
