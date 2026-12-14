// Inicio (Pages/Home.razor)
import { ScrollView, Text, View } from "react-native";
import { Button, Card, styles } from "../../components/ui";
import { useInicio } from "../../hooks/useInicio";
import { inicioStyles as s } from "./Inicio.styles";
import { pasos } from "./inicio.pasos";

export default function InicioScreen() {
  const { puedeReportar, nuevoReporte, misReportes, reportesCiudad } = useInicio();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={s.banner}>
        <Text style={s.bannerTitulo}>Bienvenido a Colonia Ciudad Inteligente</Text>
        <Text style={s.bannerTexto}>Avisa los problemas que ves en la calle y sigue cómo se solucionan.</Text>
      </View>

      {puedeReportar ? (
        <>
          <Card>
            <Text style={styles.h2}>Ingresar Reporte</Text>
            <Text style={styles.sub}>Cuéntanos qué pasa, dónde es y agrega fotos. Con una foto, la IA te ayuda a completar el formulario.</Text>
            <Button title="Nuevo Reporte" onPress={nuevoReporte} />
          </Card>
          <Card>
            <Text style={styles.h2}>Mis Reportes</Text>
            <Text style={styles.sub}>Todos los reportes que hiciste, en un solo lugar.</Text>
            <Button title="Ver Reportes" variant="outline" onPress={misReportes} />
          </Card>
        </>
      ) : null}
      <Card>
        <Text style={styles.h2}>Reportes de la Ciudad</Text>
        <Text style={styles.sub}>Mira los reportes de los vecinos y las respuestas de la administración.</Text>
        <Button title="Ver Reportes" variant="outline" onPress={reportesCiudad} />
      </Card>

      <Card>
        <Text style={styles.kicker}>¿Cómo Funciona?</Text>
        {pasos.map(([titulo, texto], i) => (
          <View key={titulo} style={s.paso}>
            <View style={s.numero}>
              <Text style={s.numeroTexto}>{i + 1}</Text>
            </View>
            <View style={s.pasoTexto}>
              <Text style={styles.bold}>{titulo}</Text>
              <Text style={styles.small}>{texto}</Text>
            </View>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}
