// Layout raíz (Expo Router, clase 05): comparte la sesión con toda la app y define el Stack.
import { Stack } from "expo-router";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { SesionProvider, useSesion } from "../src/context/SesionContext";
import { useAvisos } from "../src/hooks/useAvisos";
import { useSincronizacionAutomatica } from "../src/hooks/useConexion";
import { BarraConexion } from "../src/components/BarraConexion";
import { colors } from "../src/components/ui";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SesionProvider>
        <StatusBar style="light" />
        <View style={{ flex: 1, backgroundColor: colors.navy }}>
          {/* Cartel del modo sin conexión. El Stack va en otro SafeAreaProvider para que, cuando
              el cartel está visible, los encabezados no vuelvan a dejar el espacio de la barra de estado. */}
          <BarraConexion />
          <SafeAreaProvider style={{ flex: 1 }}>
            <Navegacion />
          </SafeAreaProvider>
        </View>
        <Avisos />
        <Sincronizacion />
      </SesionProvider>
    </SafeAreaProvider>
  );
}

// El Stack de la app. Las pantallas sin pestañas (detalle, formularios) dejan abajo el espacio
// de la barra de navegación de Android para que no tape el final del contenido; las pestañas no,
// porque su barra ya deja ese espacio.
function Navegacion() {
  const insets = useSafeAreaInsets();
  const { listo, estaLogueado } = useSesion();
  // Las pantallas con datos solo existen con la sesión iniciada. Mientras se restaura la sesión
  // guardada (listo = false) se dejan disponibles para no mandar al login antes de tiempo.
  const conSesion = !listo || estaLogueado;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.navy },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: { fontWeight: "700" },
        contentStyle: { backgroundColor: colors.bg, paddingBottom: insets.bottom },
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Protected guard={conSesion}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
        <Stack.Screen name="reporte/[id]" />
        <Stack.Screen name="tarea/[id]/index" />
        <Stack.Screen name="tarea/[id]/informe" />
        <Stack.Screen name="admin/asignar/[id]" />
        <Stack.Screen name="admin/auditoria" />
        <Stack.Screen name="admin/estadisticas" />
        <Stack.Screen name="admin/obras/index" />
        <Stack.Screen name="admin/obras/[id]" />
        <Stack.Screen name="admin/obras/editar" />
        <Stack.Screen name="admin/recursos/index" />
        <Stack.Screen name="admin/recursos/editar" />
        <Stack.Screen name="admin/usuarios/index" />
        <Stack.Screen name="admin/usuarios/[id]" />
        <Stack.Screen name="admin/usuarios/editar" />
      </Stack.Protected>
      <Stack.Screen name="login" options={{ title: "Iniciar Sesión" }} />
      <Stack.Screen name="registro" options={{ title: "Registro" }} />
      <Stack.Screen name="verificar-codigo" options={{ title: "Código de acceso" }} />
    </Stack>
  );
}

// Notificaciones locales (necesita estar dentro de SesionProvider)
function Avisos() {
  useAvisos();
  return null;
}

// Envía los cambios pendientes al volver la conexión (modo sin conexión, clase 07)
function Sincronizacion() {
  useSincronizacionAutomatica();
  return null;
}
