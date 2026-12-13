// Gestión de Reportes (Pages/Admin/GestionReportes.razor)
// El administrador revisa los reportes, los verifica (prioridad) y asigna quién los arregla.
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useGestion } from "../../hooks/useGestion";
import { EstadosReporte } from "../../constants/catalogos";
import { RequiereRol } from "../../components/Reutilizables";
import { Aviso, Button, Cargando, Encabezado, opciones, Paginador, Select, styles, Vacio } from "../../components/ui";
import { ReporteGestionCard } from "../../components/admin/gestion/ReporteGestionCard";
import { FiltrosGestion } from "./FiltrosGestion";
import { gestionStyles as s } from "./Gestion.styles";

export default function GestionScreen() {
  const router = useRouter();
  const g = useGestion();
  const { busqueda } = g;

  return (
    <RequiereRol roles={["Administrador"]}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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
          <>
            <View style={[styles.row, s.entre]}>
              <Text style={styles.text}>
                Total: <Text style={styles.bold}>{busqueda.total}</Text> reportes
              </Text>
              <Text style={styles.text}>
                Página <Text style={styles.bold}>{busqueda.pagina}</Text> de <Text style={styles.bold}>{busqueda.totalPaginas}</Text>
              </Text>
            </View>

            {busqueda.items.map((r) => (
              <ReporteGestionCard
                key={r.id}
                reporte={r}
                onGestionar={() => router.push(`/reporte/${r.id}`)}
                onAsignar={() => router.push(`/admin/asignar/${r.id}`)}
              />
            ))}

            <Paginador pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} onCambiar={(p) => g.cambiar({ pagina: p }, true)} />
          </>
        )}
      </ScrollView>
    </RequiereRol>
  );
}
