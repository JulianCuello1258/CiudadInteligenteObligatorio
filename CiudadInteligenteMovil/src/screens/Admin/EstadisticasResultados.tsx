// Resultados de estadísticas: indicadores, tiempos promedio por categoría y tablas de barras.
import { Text, View } from "react-native";
import { EstadisticasDto } from "../../types";
import { Card, styles } from "../../components/ui";
import { Indicador, TablaBarras } from "../../components/admin/gestion/comunes";
import { estilos } from "./Estadisticas.styles";
import { ordenarPromedios } from "./estadisticasLogica";

export function EstadisticasResultados({ datos }: { datos: EstadisticasDto }) {
  const promedios = ordenarPromedios(datos.promedioPorCategoria);
  return (
    <>
      <View style={[styles.row, estilos.indicadores]}>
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
            <View key={dato.nombre} style={[styles.row, estilos.fila]}>
              <Text style={[styles.text, estilos.etiqueta]}>{dato.nombre}</Text>
              <Text style={styles.bold}>{dato.dias.toFixed(1)} días</Text>
            </View>
          ))
        )}
      </Card>

      <TablaBarras titulo="Reportes por estado" datos={datos.porEstado} />
      <TablaBarras titulo="Reportes por prioridad" datos={datos.porPrioridad} />
    </>
  );
}
