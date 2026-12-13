// Reportes de la ciudad (Pages/Reportes/ListaReportes.razor)
// Listado público con filtros, orden y paginación. No muestra datos personales
// (el autor solo lo ve el administrador).
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ReporteCard, RequiereRol } from "../../components/Reutilizables";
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

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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
        <>
          <ResumenPagina prefijo="Total:" total={busqueda.total} pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} />
          {busqueda.items.map((rep) => (
            <ReporteCard key={rep.id} reporte={rep} onVerDetalle={(id) => router.push(`/reporte/${id}`)} mostrarAutor={tieneRol("Administrador")} />
          ))}
          <Paginador pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} onCambiar={r.cambiarPagina} />
        </>
      )}
    </ScrollView>
  );
}
