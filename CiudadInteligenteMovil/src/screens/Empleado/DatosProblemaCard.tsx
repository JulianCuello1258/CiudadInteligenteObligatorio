// Tarjeta "Datos del problema" de una tarea.
import { Linking, Pressable, Text, View } from "react-native";
import { ReporteReadDto } from "../../types";
import { fecha } from "../../constants/catalogos";
import { Card, EstadoPill, PrioridadTag, styles } from "../../components/ui";
import { CabeceraCard } from "../../components/empleado/TareaPartes";
import { tareaStyles } from "./Tarea.styles";
import { urlMapa } from "./tareaLogica";
import { hitSlop } from "../../theme/theme";

export function DatosProblemaCard({ reporte }: { reporte: ReporteReadDto }) {
  const { latitud, longitud } = reporte;
  return (
    <Card style={tareaStyles.tarjetaOro}>
      <CabeceraCard titulo="Datos del problema" derecha={<EstadoPill estado={reporte.estado} />} />
      <View style={tareaStyles.dato}>
        <Text style={styles.label}>Dirección</Text>
        <Text style={styles.text}>{reporte.direccion}</Text>
        {latitud != null && longitud != null ? (
          <Pressable hitSlop={hitSlop} onPress={() => void Linking.openURL(urlMapa(latitud, longitud))} accessibilityRole="link">
            <Text style={tareaStyles.enlace}>Ver en el mapa ↗</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={tareaStyles.dato}>
        <Text style={styles.label}>Prioridad</Text>
        {reporte.prioridad ? (
          <PrioridadTag prioridad={reporte.prioridad} />
        ) : (
          <Text style={[styles.small, tareaStyles.sinAsignar]}>Sin asignar</Text>
        )}
      </View>
      <View style={tareaStyles.dato}>
        <Text style={styles.label}>Reportado</Text>
        <Text style={styles.text}>{fecha(reporte.fechaRegistro)}</Text>
      </View>
      <View style={tareaStyles.dato}>
        <Text style={styles.label}>Descripción</Text>
        <Text style={styles.text}>{reporte.descripcion}</Text>
      </View>
    </Card>
  );
}
