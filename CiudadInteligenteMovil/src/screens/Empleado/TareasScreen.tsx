// Mis Tareas (Pages/Empleado/MisTareas.razor): los reportes asignados al empleado,
// filtrados por estado y paginados. Se marca en cuáles es el líder.
import { FlatList, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useTareas } from "../../hooks/useTareas";
import { EstadosPublicos } from "../../constants/catalogos";
import { Aviso, Cargando, Encabezado, opciones, Paginador, Select, styles, Vacio } from "../../components/ui";
import { ReporteCard, RequiereRol } from "../../components";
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

  const items = cargando || error != null || !tareas ? [] : tareas.items;

  // FlatList para listas que pueden crecer (React Native Essentials: renderiza solo lo visible)
  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={items}
      keyExtractor={(r) => String(r.id)}
      ListHeaderComponent={
        <View style={styles.listaCabecera}>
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
            <View style={[styles.row, tareasStyles.resumen]}>
              <Text style={styles.sub}>
                Tareas asignadas: <Text style={styles.bold}>{tareas.total}</Text>
              </Text>
              <Text style={styles.sub}>
                Página <Text style={styles.bold}>{tareas.pagina}</Text> de <Text style={styles.bold}>{tareas.totalPaginas}</Text>
              </Text>
            </View>
          )}
        </View>
      }
      renderItem={({ item: reporte }) => (
        <ReporteCard
          reporte={reporte}
          textoBoton="Abrir tarea"
          empleadoId={usuarioId}
          onVerDetalle={(id) => router.push(`/tarea/${id}`)}
        />
      )}
      ListFooterComponent={
        items.length > 0 && tareas ? <Paginador pagina={pagina} totalPaginas={tareas.totalPaginas} onCambiar={setPagina} /> : undefined
      }
    />
  );
}
