// Listado de recursos con filtro por estado y baja (Pages/Admin/Recursos/ListaRecursos.razor)
import { FlatList, View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { confirmar, RequiereRol } from "../../components/Reutilizables";
import { RecursoDto } from "../../types";
import { EstadosRecurso } from "../../constants/catalogos";
import { Aviso, Button, Card, Cargando, Encabezado, opciones, Select, styles, Vacio } from "../../components/ui";
import { useRecursos } from "../../hooks/useRecursos";
import { RecursoItem } from "./RecursoItem";
import { estilos } from "./RecursosLista.styles";

export default function RecursosListaScreen() {
  const router = useRouter();
  const r = useRecursos();

  // Confirma antes de dar de baja
  async function onDarDeBaja(recurso: RecursoDto) {
    const ok = await confirmar(
      `¿Dar de baja ${recurso.nombre}? Queda Inactivo (no se elimina) y ya no se puede asignar.`,
      "Sí, dar de baja",
    );
    if (ok) await r.darDeBaja(recurso);
  }

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: "Recursos" }} />
      <FlatList
        style={styles.screen}
        contentContainerStyle={styles.content}
        // FlatList para listas que pueden crecer (React Native Essentials: renderiza solo lo visible)
        data={r.cargando || r.error != null ? [] : r.recursos}
        keyExtractor={(x) => String(x.id)}
        ListHeaderComponent={
          <View style={estilos.cabecera}>
            <Encabezado
              kicker="Administración"
              titulo="Recursos"
              descripcion="Vehículos, herramientas y equipos: en qué estado están y en qué reporte se usan."
            />
            <Button title="Nuevo Recurso" onPress={() => router.push("/admin/recursos/editar")} />

            <Card>
              <Select label="Estado" vacio="Todos los estados" items={opciones(EstadosRecurso)} value={r.estado} onChange={r.setEstado} />
              <Button title="Filtrar" onPress={r.filtrar} />
            </Card>

            <Aviso texto={r.errorBaja} />

            {r.cargando ? (
              <Cargando texto="Cargando recursos..." />
            ) : r.error != null ? (
              <Aviso texto={r.error} onReintentar={() => void r.recargar()} />
            ) : r.recursos.length === 0 ? (
              <Vacio titulo="No hay recursos con ese filtro." />
            ) : null}
          </View>
        }
        renderItem={({ item: recurso }) => (
          <RecursoItem
            recurso={recurso}
            onVerReporte={(reporteId) => router.push(`/reporte/${reporteId}`)}
            onEditar={() => router.push({ pathname: "/admin/recursos/editar", params: { id: String(recurso.id) } })}
            onDarDeBaja={() => void onDarDeBaja(recurso)}
          />
        )}
      />
    </RequiereRol>
  );
}
