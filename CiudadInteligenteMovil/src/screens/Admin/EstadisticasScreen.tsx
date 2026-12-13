// Estadísticas (Pages/Admin/Estadisticas.razor)
// Cuántos reportes hay, cuánto se tarda en resolverlos y cómo están los equipos, con filtro de fechas.
import { ScrollView } from "react-native";
import { Stack } from "expo-router";
import { RequiereRol } from "../../components/Reutilizables";
import { Aviso, Button, Card, Cargando, CampoFecha, Encabezado, styles } from "../../components/ui";
import { errorFecha } from "../../components/admin/gestion/comunes";
import { useEstadisticas } from "../../hooks/useEstadisticas";
import { EstadisticasResultados } from "./EstadisticasResultados";

export default function EstadisticasScreen() {
  const e = useEstadisticas();

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: "Estadísticas" }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Encabezado
          kicker="Administración"
          titulo="Estadísticas"
          descripcion="Cuántos reportes hay, cuánto se tarda en resolverlos y cómo están los equipos. Puedes filtrar por fechas."
        />

        <Card>
          <CampoFecha label="Desde" value={e.desde} onChangeText={e.setDesde} error={errorFecha(e.desde)} />
          <CampoFecha label="Hasta" value={e.hasta} onChangeText={e.setHasta} error={errorFecha(e.hasta)} />
          <Button title="Actualizar" onPress={e.actualizar} />
        </Card>

        {e.cargando ? (
          <Cargando />
        ) : e.error ? (
          <Aviso texto={e.error} onReintentar={() => void e.recargar()} />
        ) : e.datos ? (
          <EstadisticasResultados datos={e.datos} />
        ) : null}
      </ScrollView>
    </RequiereRol>
  );
}
