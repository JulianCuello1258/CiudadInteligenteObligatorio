// Mis Reportes (Pages/Reportes/MisReportes.razor)
// Los reportes que hizo el usuario logueado (filtro autorId de la API), paginados.
import { FlatList, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ReporteCard, RequiereRol } from "../../components";
import { Pendientes } from "../../components/Pendientes";
import { Aviso, Button, Cargando, Paginador, styles, Vacio } from "../../components/ui";
import { useMisReportes } from "../../hooks/useMisReportes";
import { listaStyles } from "./ListaReportes.styles";
import { ResumenPagina } from "./ResumenPagina";

export default function MisReportesScreen() {
  return (
    <RequiereRol roles={["Ciudadano", "Empleado"]}>
      <ListaMisReportes />
    </RequiereRol>
  );
}

function ListaMisReportes() {
  const router = useRouter();
  const { busqueda, cargando, error, recargar, cambiarPagina } = useMisReportes();

  const items = cargando || error || !busqueda ? [] : busqueda.items;

  // FlatList para listas que pueden crecer (React Native Essentials: renderiza solo lo visible)
  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={items}
      keyExtractor={(r) => String(r.id)}
      ListHeaderComponent={
        <View style={styles.listaCabecera}>
          <View style={listaStyles.encabezado}>
            <Text style={styles.kicker}>Mis reportes</Text>
            <Text style={styles.title}>Mis Reportes</Text>
            <Text style={styles.sub}>Mira en qué estado están tus reportes y las respuestas que recibiste.</Text>
          </View>
          <Button title="Nuevo Reporte" onPress={() => router.push("/nuevo-reporte")} />

          {/* Reportes guardados sin conexión que aún no llegaron a la API */}
          <Pendientes soloReportes />

          {cargando ? (
            <Cargando texto="Cargando tus reportes..." />
          ) : error ? (
            <Aviso texto={error} onReintentar={() => void recargar()} />
          ) : !busqueda || busqueda.items.length === 0 ? (
            <Vacio titulo="Aún no creaste ningún reporte.">
              <Button title="Crear mi primer reporte" onPress={() => router.push("/nuevo-reporte")} />
            </Vacio>
          ) : (
            <ResumenPagina prefijo="Tienes" total={busqueda.total} pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} />
          )}
        </View>
      }
      renderItem={({ item: r }) => <ReporteCard reporte={r} onVerDetalle={(id) => router.push(`/reporte/${id}`)} />}
      ListFooterComponent={
        items.length > 0 && busqueda ? (
          <Paginador pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} onCambiar={cambiarPagina} />
        ) : undefined
      }
    />
  );
}
