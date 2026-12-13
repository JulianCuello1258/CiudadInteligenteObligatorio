// Menú de administración: las opciones de la sección "Administración" del menú de la web (NavMenu.razor)
import { ScrollView, Text } from "react-native";
import { Href, useRouter } from "expo-router";
import { RequiereRol } from "../../components/Reutilizables";
import { Button, Card, styles } from "../../components/ui";

const secciones: { titulo: string; texto: string; ruta: Href }[] = [
  { titulo: "Obras", texto: "Obras públicas y los reportes vinculados.", ruta: "/admin/obras" },
  { titulo: "Recursos", texto: "Vehículos, herramientas, maquinaria, equipamiento y materiales.", ruta: "/admin/recursos" },
  { titulo: "Usuarios", texto: "Empleados, administradores y ciudadanos.", ruta: "/admin/usuarios" },
  { titulo: "Estadísticas", texto: "Indicadores de reportes, obras y recursos.", ruta: "/admin/estadisticas" },
  { titulo: "Auditoría", texto: "Quién cambió qué y cuándo.", ruta: "/admin/auditoria" },
];

export default function AdminMenuScreen() {
  const router = useRouter();
  return (
    <RequiereRol roles={["Administrador"]}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        {secciones.map((s) => (
          <Card key={s.titulo}>
            <Text style={styles.h2}>{s.titulo}</Text>
            <Text style={styles.sub}>{s.texto}</Text>
            <Button title={`Ver`} variant="outline" onPress={() => router.push(s.ruta)} />
          </Card>
        ))}
      </ScrollView>
    </RequiereRol>
  );
}
