// Listado de obras públicas (Pages/Admin/Obras/ListaObras.razor)
import { useCallback, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import { obraApi } from "../../../src/services";
import { ObraDto } from "../../../src/types";
import { RequiereRol } from "../../../src/components/Reutilizables";
import { Aviso, Button, Card, Cargando, Dato, Encabezado, EstadoPill, styles, Vacio } from "../../../src/components/ui";
import { fechaDia } from "../../../src/components/admin/catalogos/comunes";

export default function ListaObras() {
  const router = useRouter();
  const [obras, setObras] = useState<ObraDto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      setObras(await obraApi.getAll());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  // Se recarga cada vez que se vuelve a la pantalla (por ejemplo, después de editar)
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, []),
  );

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
          <View style={{ gap: 14 }}>
            <Encabezado
              kicker="Administración"
              titulo="Obras Públicas"
              descripcion="Las obras de la ciudad y los reportes que resuelven."
            />
            <Button title="Nueva Obra" onPress={nueva} />

            {cargando ? (
              <Cargando texto="Cargando obras..." />
            ) : error != null ? (
              <Aviso texto={error} onReintentar={() => void cargar()} />
            ) : obras.length === 0 ? (
              <Vacio titulo="No hay obras registradas.">
                <Button title="Registrar la primera obra" onPress={nueva} />
              </Vacio>
            ) : null}
          </View>
        }
        renderItem={({ item: obra }) => (
          <Card>
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <Text style={[styles.h2, { flexShrink: 1 }]}>{obra.nombre}</Text>
              <EstadoPill estado={obra.estado} />
            </View>
            <View style={{ gap: 2 }}>
              <Dato label="Ubicación" valor={obra.ubicacion} />
              <Dato label="Inicio" valor={fechaDia(obra.fechaInicio)} />
              <Dato label="Fin estimado" valor={fechaDia(obra.finEstimado)} />
              <Dato label="Responsable" valor={obra.responsable} />
            </View>
            <View style={[styles.row, { flexWrap: "nowrap" }]}>
              <Button title="Ver" variant="outline" style={{ flex: 1 }} onPress={() => router.push(`/admin/obras/${obra.id}`)} />
              <Button
                title="Editar"
                variant="secondary"
                style={{ flex: 1 }}
                onPress={() => router.push({ pathname: "/admin/obras/editar", params: { id: String(obra.id) } })}
              />
            </View>
          </Card>
        )}
      />
    </RequiereRol>
  );
}
