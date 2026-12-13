// Reportes de la ciudad (Pages/Reportes/ListaReportes.razor)
// Listado público con filtros, orden y paginación. No muestra datos personales
// (el autor solo lo ve el administrador).
import { FlatList, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ReporteCard, RequiereRol } from "../../components";
import { Aviso, Button, Cargando, Paginador, styles, Vacio } from "../../components/ui";
import { useSesion } from "../../context/SesionContext";
import { useReportesCiudad } from "../../hooks/useReportesCiudad";
import { FiltrosReportes } from "./FiltrosReportes";
import { listaStyles } from "./ListaReportes.styles";
import { ResumenPagina } from "./ResumenPagina";

export default function ReportesCiudadScreen() {
  return (
    <RequiereRol>
      <ListaReportes />
    </RequiereRol>
  );
}

function ListaReportes() {
  const router = useRouter();
  const { tieneRol } = useSesion();
  const r = useReportesCiudad();
  const { busqueda } = r;

  const items = r.cargando || r.error || !busqueda ? [] : busqueda.items;

  // FlatList para listas que pueden crecer (React Native Essentials: renderiza solo lo visible)
  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      data={items}
      keyExtractor={(rep) => String(rep.id)}
      ListHeaderComponent={
        <View style={styles.listaCabecera}>
          <View style={listaStyles.encabezado}>
            <Text style={styles.kicker}>Reportes públicos</Text>
            <Text style={styles.title}>Reportes de la ciudad</Text>
            <Text style={styles.sub}>Lo que reportaron los vecinos. No mostramos datos personales.</Text>
          </View>
          {tieneRol("Ciudadano", "Empleado") ? <Button title="Nuevo Reporte" onPress={() => router.push("/nuevo-reporte")} /> : null}

          <FiltrosReportes r={r} />

          {r.cargando ? (
            <Cargando texto="Cargando reportes..." />
          ) : r.error ? (
            <Aviso texto={r.error} onReintentar={() => void r.recargar()} />
          ) : !busqueda || busqueda.items.length === 0 ? (
            <Vacio titulo="No hay reportes que coincidan con la búsqueda." />
          ) : (
            <ResumenPagina prefijo="Total:" total={busqueda.total} pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} />
          )}
        </View>
      }
      renderItem={({ item: rep }) => (
        <ReporteCard reporte={rep} onVerDetalle={(id) => router.push(`/reporte/${id}`)} mostrarAutor={tieneRol("Administrador")} />
      )}
      ListFooterComponent={
        items.length > 0 && busqueda ? (
          <Paginador pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} onCambiar={r.cambiarPagina} />
        ) : undefined
      }
    />
  );
}
