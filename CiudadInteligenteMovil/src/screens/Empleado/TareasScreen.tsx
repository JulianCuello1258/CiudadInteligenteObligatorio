// Mis Tareas (Pages/Empleado/MisTareas.razor): los reportes asignados al empleado,
// filtrados por estado y paginados. Se marca en cuáles es el líder.
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useTareas } from "../../hooks/useTareas";
import { EstadosPublicos } from "../../constants/catalogos";
import { Aviso, Cargando, Encabezado, opciones, Paginador, Select, styles, Vacio } from "../../components/ui";
import { ReporteCard, RequiereRol } from "../../components/Reutilizables";
import { tareasStyles } from "./Tareas.styles";

export default function TareasScreen() {
  return (
    <RequiereRol roles={["Empleado"]}>
      <Contenido />
    </RequiereRol>
  );
}

function Contenido() {
  const router = useRouter();
  const { tareas, usuarioId, pagina, setPagina, estadoFiltro, filtrarEstado, cargando, error, recargar } = useTareas();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Encabezado
        kicker="Área de Empleados"
        titulo="Mis Tareas"
        descripcion="Los reportes en los que trabajas. Te marcamos en cuáles eres el líder."
      />

      <Select items={opciones(EstadosPublicos)} value={estadoFiltro} onChange={filtrarEstado} vacio="Todas" />

      {cargando ? (
        <Cargando texto="Cargando tus tareas..." />
      ) : error != null ? (
        <Aviso texto={error} onReintentar={() => void recargar()} />
      ) : !tareas || tareas.items.length === 0 ? (
        <Vacio titulo="No tienes tareas asignadas por ahora." />
      ) : (
        <>
          <View style={[styles.row, tareasStyles.resumen]}>
            <Text style={styles.sub}>
              Tareas asignadas: <Text style={styles.bold}>{tareas.total}</Text>
            </Text>
            <Text style={styles.sub}>
              Página <Text style={styles.bold}>{tareas.pagina}</Text> de <Text style={styles.bold}>{tareas.totalPaginas}</Text>
            </Text>
          </View>

          {tareas.items.map((reporte) => (
            <ReporteCard
              key={reporte.id}
              reporte={reporte}
              textoBoton="Abrir tarea"
              empleadoId={usuarioId}
              onVerDetalle={(id) => router.push(`/tarea/${id}`)}
            />
          ))}

          <Paginador pagina={pagina} totalPaginas={tareas.totalPaginas} onCambiar={setPagina} />
        </>
      )}
    </ScrollView>
  );
}
