// Inicio (Pages/Home.razor)
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSesion } from "../../src/context/SesionContext";
import { Button, Card, colors, styles } from "../../src/components/ui";

const pasos = [
  ["Reportado", "Usted describe el problema, marca el lugar y adjunta fotos al reporte."],
  ["Verificado", "La administración revisa el reporte, confirma la autenticidad y define la prioridad. También puede rechazarlo o unirlo a un duplicado."],
  ["Asignación de profesionales", "Se asigna un equipo profesional al reporte, con un líder y recursos destinados al reporte. Los profesionales registran avances e informes del trayecto hasta la solución."],
  ["Solución y verificación", "El líder lo cierra con fotos del resultado y el administrador confirma la solución, un ciudadano puede reabrir el reporte, si este no está resuelto o presenta otro problema."],
];

export default function Home() {
  const router = useRouter();
  const { tieneRol } = useSesion();
  const puedeReportar = tieneRol("Ciudadano", "Empleado");

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={{ backgroundColor: colors.navy, borderRadius: 12, padding: 20, gap: 6 }}>
        <Text style={{ color: "white", fontSize: 22, fontWeight: "700" }}>Bienvenido a Colonia Ciudad Inteligente</Text>
        <Text style={{ color: "#d6e2ef", fontSize: 15 }}>Avisa los problemas que ves en la calle y sigue cómo se solucionan.</Text>
      </View>

      {puedeReportar ? (
        <>
          <Card>
            <Text style={styles.h2}>Ingresar Reporte</Text>
            <Text style={styles.sub}>Cuéntanos qué pasa, dónde es y agrega fotos. Con una foto, la IA te ayuda a completar el formulario.</Text>
            <Button title="Nuevo Reporte" onPress={() => router.push("/nuevo-reporte")} />
          </Card>
          <Card>
            <Text style={styles.h2}>Mis Reportes</Text>
            <Text style={styles.sub}>Todos los reportes has hecho, en un solo lugar.</Text>
            <Button title="Ver Reportes" variant="outline" onPress={() => router.push("/mis-reportes")} />
          </Card>
        </>
      ) : null}
      <Card>
        <Text style={styles.h2}>Reportes de la Ciudad</Text>
        <Text style={styles.sub}>Mira los reportes de los vecinos y las respuestas de la administración.</Text>
        <Button title="Ver Reportes" variant="outline" onPress={() => router.push("/reportes")} />
      </Card>

      <Card>
        <Text style={styles.kicker}>¿Cómo Funciona?</Text>
        {pasos.map(([titulo, texto], i) => (
          <View key={titulo} style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: "white", fontWeight: "700" }}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bold}>{titulo}</Text>
              <Text style={styles.small}>{texto}</Text>
            </View>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}
