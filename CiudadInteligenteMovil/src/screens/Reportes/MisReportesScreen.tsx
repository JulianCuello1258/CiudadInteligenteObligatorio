// Mis Reportes (Pages/Reportes/MisReportes.razor)
// Los reportes que hizo el usuario logueado (filtro autorId de la API), paginados.
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ReporteCard, RequiereRol } from "../../components/Reutilizables";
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

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={listaStyles.encabezado}>
        <Text style={styles.kicker}>Mis reportes</Text>
        <Text style={styles.title}>Mis Reportes</Text>
        <Text style={styles.sub}>Mira en qué estado están tus reportes y las respuestas que recibiste.</Text>
      </View>
      <Button title="Nuevo Reporte" onPress={() => router.push("/nuevo-reporte")} />

      {/* Reportes guardados sin conexión que Aún no llegaron a la API */}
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
        <>
          <ResumenPagina prefijo="Tienes" total={busqueda.total} pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} />
          {busqueda.items.map((r) => (
            <ReporteCard key={r.id} reporte={r} onVerDetalle={(id) => router.push(`/reporte/${id}`)} />
          ))}
          <Paginador pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} onCambiar={cambiarPagina} />
        </>
      )}
    </ScrollView>
  );
}
