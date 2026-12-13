// Estilos de los layouts de Expo Router (app/_layout.tsx y app/(tabs)/_layout.tsx).
import { StyleSheet } from "react-native";
import { colors } from "../theme/theme";

export const layoutStyles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colors.navy },
  navegador: { flex: 1 },
  icono: { fontSize: 18 },
});

export const encabezadoOpciones = {
  headerStyle: { backgroundColor: colors.navy },
  headerTintColor: colors.surface,
  headerTitleStyle: { fontWeight: "700" as const },
};

export const pestanasOpciones = {
  ...encabezadoOpciones,
  tabBarActiveTintColor: colors.navy,
  tabBarLabelStyle: { fontSize: 12, fontWeight: "700" as const },
};

export const opcionesSinEncabezado = { headerShown: false, contentStyle: { backgroundColor: colors.bg } };
