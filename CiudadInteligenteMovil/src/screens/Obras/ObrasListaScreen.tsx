// Listado de obras públicas (Pages/Admin/Obras/ListaObras.razor)
import { FlatList, Text, View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { ObraDto } from "../../types";
import { RequiereRol } from "../../components/Reutilizables";
import { Aviso, Button, Card, Cargando, Dato, Encabezado, EstadoPill, styles, Vacio } from "../../components/ui";
import { fechaDia } from "../../components/admin/catalogos/comunes";
import { useObras } from "../../hooks/useObras";
import { estilos } from "./ObrasLista.styles";

export default function ObrasListaScreen() {
  const router = useRouter();
  const { datos, cargando, error, recargar } = useObras();
  const obras = datos ?? [];

  const nueva = () => router.push("/admin/obras/editar");

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: "Obras" }} />
      <FlatList
        style={styles.screen}
        contentContainerStyle={styles.content}
        // FlatList para listas que pueden crecer (React Native Essentials: renderiza solo lo visible)
        data={cargando || error != null ? [] : obras}
        keyExtractor={(x) => String(x.id)}
        ListHeaderComponent={
          <View style={estilos.cabecera}>
            <Encabezado
              kicker="Administración"
              titulo="Obras Públicas"
              descripcion="Las obras de la ciudad y los reportes que resuelven."
            />
            <Button title="Nueva Obra" onPress={nueva} />

            {cargando ? (
              <Cargando texto="Cargando obras..." />
            ) : error != null ? (
              <Aviso texto={error} onReintentar={() => void recargar()} />
            ) : obras.length === 0 ? (
              <Vacio titulo="No hay obras registradas.">
                <Button title="Registrar la primera obra" onPress={nueva} />
              </Vacio>
            ) : null}
          </View>
        }
        renderItem={({ item: obra }) => <ObraItem obra={obra} onVer={() => router.push(`/admin/obras/${obra.id}`)} onEditar={() => router.push({ pathname: "/admin/obras/editar", params: { id: String(obra.id) } })} />}
      />
    </RequiereRol>
  );
}

function ObraItem({ obra, onVer, onEditar }: { obra: ObraDto; onVer: () => void; onEditar: () => void }) {
  return (
    <Card>
      <View style={[styles.row, estilos.filaEntre]}>
        <Text style={[styles.h2, estilos.nombre]}>{obra.nombre}</Text>
        <EstadoPill estado={obra.estado} />
      </View>
      <View style={estilos.datos}>
        <Dato label="Ubicación" valor={obra.ubicacion} />
        <Dato label="Inicio" valor={fechaDia(obra.fechaInicio)} />
        <Dato label="Fin estimado" valor={fechaDia(obra.finEstimado)} />
        <Dato label="Responsable" valor={obra.responsable} />
      </View>
      <View style={[styles.row, estilos.filaNoWrap]}>
        <Button title="Ver" variant="outline" style={estilos.mitad} onPress={onVer} />
        <Button title="Editar" variant="secondary" style={estilos.mitad} onPress={onEditar} />
      </View>
    </Card>
  );
}
