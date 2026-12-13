// Gestión de Reportes (Pages/Admin/GestionReportes.razor)
// El administrador revisa los reportes, los verifica (prioridad) y asigna quién los arregla.
import { FlatList, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useGestion } from "../../hooks/useGestion";
import { EstadosReporte } from "../../constants/catalogos";
import { RequiereRol } from "../../components";
import { Aviso, Button, Cargando, Encabezado, opciones, Paginador, Select, styles, Vacio } from "../../components/ui";
import { ReporteGestionCard } from "../../components/admin/gestion/ReporteGestionCard";
import { FiltrosGestion } from "./FiltrosGestion";
import { gestionStyles as s } from "./Gestion.styles";

export default function GestionScreen() {
  const router = useRouter();
  const g = useGestion();
  const { busqueda } = g;

  const items = g.cargando || g.error ? [] : busqueda.items;

  // FlatList para listas que pueden crecer (React Native Essentials: renderiza solo lo visible)
  return (
    <RequiereRol roles={["Administrador"]}>
      <FlatList
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        data={items}
        keyExtractor={(r) => String(r.id)}
        ListHeaderComponent={
          <View style={styles.listaCabecera}>
            <Encabezado
              kicker="Administración"
              titulo="Gestión de Reportes"
              descripcion="Revisa los reportes, decide qué tan urgentes son y asigna quién los arregla."
            />
            <Button title="Ver estadísticas" variant="outline" onPress={() => router.push("/admin/estadisticas")} />

            {/* Atajos por estado. Los reportes nuevos sin verificar son los "Reportado" sin prioridad. */}
            <Select items={opciones(EstadosReporte)} value={g.filtro.estado} onChange={g.filtrarEstado} vacio="Todos" />

            <FiltrosGestion
              filtro={g.filtro}
              categorias={g.categorias}
              errorFiltro={g.errorFiltro}
              onCambiar={g.cambiar}
              onLimpiar={g.limpiarFiltros}
              onBuscar={g.buscar}
            />

            {g.cargando ? (
              <Cargando texto="Cargando reportes..." />
            ) : g.error ? (
              <Aviso texto={g.error} onReintentar={() => void g.recargar()} />
            ) : busqueda.items.length === 0 ? (
              <Vacio titulo="Sin resultados" texto="No hay reportes que coincidan con la búsqueda." />
            ) : (
              <View style={[styles.row, s.entre]}>
                <Text style={styles.text}>
                  Total: <Text style={styles.bold}>{busqueda.total}</Text> reportes
                </Text>
                <Text style={styles.text}>
                  Página <Text style={styles.bold}>{busqueda.pagina}</Text> de <Text style={styles.bold}>{busqueda.totalPaginas}</Text>
                </Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item: r }) => (
          <ReporteGestionCard
            reporte={r}
            onGestionar={() => router.push(`/reporte/${r.id}`)}
            onAsignar={() => router.push(`/admin/asignar/${r.id}`)}
          />
        )}
        ListFooterComponent={
          items.length > 0 ? (
            <Paginador pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} onCambiar={(p) => g.cambiar({ pagina: p }, true)} />
          ) : undefined
        }
      />
    </RequiereRol>
  );
}
