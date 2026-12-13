// Pestañas de la app: equivalen al menú lateral de la web (NavMenu.razor).
// Cada rol ve solo sus opciones (href: null oculta la pestaña).
import { Redirect, Tabs } from "expo-router";
import { Text } from "react-native";
import { useSesion } from "../../src/context/SesionContext";
import { Cargando, colors } from "../../src/components/ui";

const icono = (emoji: string) => () => <Text style={{ fontSize: 18 }}>{emoji}</Text>;

export default function TabsLayout() {
  const { listo, estaLogueado, tieneRol } = useSesion();
  if (!listo) return <Cargando />;
  if (!estaLogueado) return <Redirect href="/login" />;

  const ciudadano = tieneRol("Ciudadano", "Empleado"); // el empleado también puede crear reportes
  const empleado = tieneRol("Empleado");
  const admin = tieneRol("Administrador");

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.navy },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: { fontWeight: "700" },
        tabBarActiveTintColor: colors.navy,
        tabBarLabelStyle: { fontSize: 10, fontWeight: "700" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Inicio", tabBarIcon: icono("🏠") }} />
      <Tabs.Screen name="reportes" options={{ title: "Reportes de la ciudad", tabBarLabel: "Ciudad", tabBarIcon: icono("🗺") }} />
      <Tabs.Screen name="nuevo-reporte" options={{ title: "Nuevo Reporte", tabBarLabel: "Nuevo", tabBarIcon: icono("➕"), href: ciudadano ? undefined : null }} />
      <Tabs.Screen name="mis-reportes" options={{ title: "Mis Reportes", tabBarIcon: icono("📋"), href: ciudadano ? undefined : null }} />
      <Tabs.Screen name="tareas" options={{ title: "Mis Tareas", tabBarLabel: "Tareas", tabBarIcon: icono("🗞️"), href: empleado ? undefined : null }} />
      <Tabs.Screen name="gestion" options={{ title: "Gestión de Reportes", tabBarLabel: "Reportes", tabBarIcon: icono("📑"), href: admin ? undefined : null }} />
      <Tabs.Screen name="admin" options={{ title: "Administración", tabBarLabel: "Gestión", tabBarIcon: icono("🛠️"), href: admin ? undefined : null }} />
      <Tabs.Screen name="cuenta" options={{ title: "Mi cuenta", tabBarLabel: "Cuenta", tabBarIcon: icono("👤") }} />
    </Tabs>
  );
}
