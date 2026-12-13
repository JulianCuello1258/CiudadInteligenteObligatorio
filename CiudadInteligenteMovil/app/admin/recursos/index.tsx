// Listado de recursos con filtro por estado y baja (Pages/Admin/Recursos/ListaRecursos.razor)
import { useCallback, useRef, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import { recursoApi } from "../../../src/services";
import { RecursoDto } from "../../../src/types";
import { confirmar, RequiereRol } from "../../../src/components/Reutilizables";
import { EstadosRecurso } from "../../../src/constants/catalogos";
import {
  Aviso,
  Button,
  Card,
  Cargando,
  colors,
  Dato,
  Encabezado,
  EstadoPill,
  opciones,
  Select,
  styles,
  Vacio,
} from "../../../src/components/ui";

export default function ListaRecursos() {
  const router = useRouter();
  const [recursos, setRecursos] = useState<RecursoDto[]>([]);
  const [estado, setEstado] = useState<string | null>(null);
  // Filtro aplicado con "Filtrar" (el que se usa al volver a la pantalla)
  const filtro = useRef<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorBaja, setErrorBaja] = useState<string | null>(null);

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      setRecursos(await recursoApi.getAll(filtro.current));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, []),
  );

  function filtrar() {
    filtro.current = estado;
    void cargar();
  }

  // Dar de baja = pasar a "Inactivo". El recurso no se borra.
  async function darDeBaja(recurso: RecursoDto) {
    const ok = await confirmar(
      `¿Dar de baja ${recurso.nombre}? Queda Inactivo (no se elimina) y ya no se puede asignar.`,
      "Sí, dar de baja",
    );
    if (!ok) return;

    setErrorBaja(null);
    try {
      await recursoApi.actualizar(recurso.id, { ...recurso, estado: "Inactivo" });
      await cargar();
    } catch (e: any) {
      setErrorBaja(e.message);
      // Si la API rechazó el cambio se recarga la lista (si no hubo conexión, no)
      if (e.codigo !== 0) await cargar();
    }
  }

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: "Recursos" }} />
      <FlatList
        style={styles.screen}
        contentContainerStyle={styles.content}
        // FlatList para listas que pueden crecer (React Native Essentials: renderiza solo lo visible)
        data={cargando || error != null ? [] : recursos}
        keyExtractor={(x) => String(x.id)}
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <Encabezado
              kicker="Administración"
              titulo="Recursos"
              descripcion="Vehículos, herramientas y equipos: en qué estado están y en qué reporte se usan."
            />
            <Button title="Nuevo Recurso" onPress={() => router.push("/admin/recursos/editar")} />

            <Card>
              <Select label="Estado" vacio="Todos los estados" items={opciones(EstadosRecurso)} value={estado} onChange={setEstado} />
              <Button title="Filtrar" onPress={filtrar} />
            </Card>

            <Aviso texto={errorBaja} />

            {cargando ? (
              <Cargando texto="Cargando recursos..." />
            ) : error != null ? (
              <Aviso texto={error} onReintentar={() => void cargar()} />
            ) : recursos.length === 0 ? (
              <Vacio titulo="No hay recursos con ese filtro." />
            ) : null}
          </View>
        }
        renderItem={({ item: recurso }) => (
          <Card>
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <Text style={[styles.h2, { flexShrink: 1 }]}>{recurso.nombre}</Text>
              <EstadoPill estado={recurso.estado} />
            </View>
            <View style={{ gap: 2 }}>
              <Dato label="Tipo" valor={recurso.tipo} />
              <Text style={styles.text}>
                <Text style={styles.bold}>Usado en: </Text>
                {recurso.reporteId != null ? (
                  <Text style={{ color: colors.blue, fontWeight: "700" }} onPress={() => router.push(`/reporte/${recurso.reporteId}`)}>
                    Reporte #{recurso.reporteId}
                  </Text>
                ) : (
                  "-"
                )}
              </Text>
              {recurso.descripcion ? <Text style={styles.small}>{recurso.descripcion}</Text> : null}
            </View>
            <View style={[styles.row, { flexWrap: "nowrap" }]}>
              <Button
                title="Editar"
                variant="secondary"
                style={{ flex: 1 }}
                onPress={() => router.push({ pathname: "/admin/recursos/editar", params: { id: String(recurso.id) } })}
              />
              {recurso.estado !== "Inactivo" ? (
                <Button
                  title="Dar de baja"
                  variant="secondary"
                  style={{ flex: 1 }}
                  disabled={recurso.estado === "En uso"}
                  onPress={() => darDeBaja(recurso)}
                />
              ) : null}
            </View>
            {recurso.estado === "En uso" ? <Text style={styles.small}>No se puede dar de baja hasta que termine el reporte</Text> : null}
          </Card>
        )}
      />
    </RequiereRol>
  );
}
