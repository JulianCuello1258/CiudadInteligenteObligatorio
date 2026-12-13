// Estadísticas (Pages/Admin/Estadisticas.razor)
// Cuántos reportes hay, cuánto se tarda en resolverlos y cómo están los equipos, con filtro de fechas.
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Stack } from "expo-router";
import { estadisticaApi } from "../../src/services";
import { EstadisticasDto } from "../../src/types";
import { RequiereRol } from "../../src/components/Reutilizables";
import { Aviso, Button, Card, Cargando, Encabezado, styles, CampoFecha } from "../../src/components/ui";
import { errorFecha, fechaOVacio, Indicador, TablaBarras } from "../../src/components/admin/gestion/comunes";

export default function Estadisticas() {
  const [datos, setDatos] = useState<EstadisticasDto | null>(null);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function cargar() {
    setError(null);
    if (errorFecha(desde) || errorFecha(hasta)) {
      setError("Revisa las fechas: usa el formato AAAA-MM-DD.");
      setCargando(false);
      return;
    }
    const d = fechaOVacio(desde);
    const h = fechaOVacio(hasta);
    if (d && h && d > h) {
      setError("La fecha 'Desde' tiene que ser antes que 'Hasta'.");
      setCargando(false);
      return;
    }

    setCargando(true);
    try {
      setDatos(await estadisticaApi.obtener(d, h));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  // Tiempo promedio por categoría, de mayor a menor
  const promedios = datos ? [...datos.promedioPorCategoria].sort((a, b) => b.dias - a.dias) : [];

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
          <CampoFecha
            label="Desde"
            value={desde}
            onChangeText={setDesde}
            error={errorFecha(desde)}
          />
          <CampoFecha
            label="Hasta"
            value={hasta}
            onChangeText={setHasta}
            error={errorFecha(hasta)}
          />
          <Button title="Actualizar" onPress={cargar} />
        </Card>

        {cargando ? (
          <Cargando />
        ) : error ? (
          <Aviso texto={error} onReintentar={() => void cargar()} />
        ) : datos ? (
          <>
            <View style={[styles.row, { gap: 10, alignItems: "stretch" }]}>
              <Indicador label="Total de reportes" valor={datos.totalReportes} />
              <Indicador label="Pendientes" valor={datos.pendientes} tipo="warn" />
              <Indicador label="En curso" valor={datos.enCurso} tipo="info" />
              <Indicador label="Solucionados" valor={datos.solucionados} tipo="success" />
              <Indicador label="Rechazados" valor={datos.rechazados} tipo="danger" />
              <Indicador label="Promedio de resolución" valor={datos.promedioDiasResolucion.toFixed(1)} sufijo="días" tipo="info" />
              <Indicador label="Empleados disponibles" valor={datos.empleadosDisponibles} />
              <Indicador label="Recursos en uso" valor={datos.recursosEnUso} />
              <Indicador label="Obras activas" valor={datos.obrasActivas} />
            </View>

            <TablaBarras titulo="Reportes por categoría" datos={datos.porCategoria} />

            <Card>
              <Text style={styles.h2}>Tiempo promedio de resolución por categoría</Text>
              {promedios.length === 0 ? (
                <Text style={styles.sub}>Sin datos.</Text>
              ) : (
                promedios.map((dato) => (
                  <View key={dato.nombre} style={[styles.row, { justifyContent: "space-between", flexWrap: "nowrap" }]}>
                    <Text style={[styles.text, { flex: 1 }]}>{dato.nombre}</Text>
                    <Text style={styles.bold}>{dato.dias.toFixed(1)} días</Text>
                  </View>
                ))
              )}
            </Card>

            <TablaBarras titulo="Reportes por estado" datos={datos.porEstado} />
            <TablaBarras titulo="Reportes por prioridad" datos={datos.porPrioridad} />
          </>
        ) : null}
      </ScrollView>
    </RequiereRol>
  );
}
