// Asignar Reporte (Pages/Admin/AsignarReporte.razor)
// El administrador elige los empleados (con un líder) y los recursos disponibles para un reporte verificado.
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { recursoApi, reparacionApi, reporteApi, usuarioApi } from "../../../src/services";
import { RecursoDto, ReporteReadDto, UsuarioReadDto } from "../../../src/types";
import { EstadosEnCurso } from "../../../src/constants/catalogos";
import { confirmar, RequiereRol } from "../../../src/components/Reutilizables";
import { Aviso, Button, Card, Cargando, Check, colors, Encabezado, EstadoPill, PrioridadTag, styles } from "../../../src/components/ui";
import { Avatar, Radio } from "../../../src/components/admin/gestion/comunes";

export default function AsignarReporte() {
  const router = useRouter();
  const { id: idParam } = useLocalSearchParams<{ id: string }>();
  const id = Number(idParam);

  const [reporte, setReporte] = useState<ReporteReadDto | null>(null);
  const [empleados, setEmpleados] = useState<UsuarioReadDto[]>([]);
  const [recursos, setRecursos] = useState<RecursoDto[]>([]);
  const [seleccionEmpleados, setSeleccionEmpleados] = useState<number[]>([]);
  const [seleccionRecursos, setSeleccionRecursos] = useState<number[]>([]);
  const [liderId, setLiderId] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Solo reportes verificados (con prioridad) que Aún no terminaron; también se puede sumar gente a uno en proceso.
  // Asignar no cambia el estado: queda en el historial.
  const puedeAsignar =
    reporte != null && !!reporte.prioridad && !reporte.reportePrincipalId && EstadosEnCurso.includes(reporte.estado);

  useEffect(() => {
    void cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function cargar() {
    setCargando(true);
    setErrorCarga(null);
    try {
      const r = await reporteApi.getById(id);
      setReporte(r);

      if (r.empleados.length > 0) {
        const elegidos = r.empleados.map((e) => e.empleadoId);
        setSeleccionEmpleados(elegidos);
        setLiderId(r.empleados.find((e) => e.esLider)?.empleadoId ?? elegidos[0]);
      }

      const todos = await usuarioApi.getAll("Empleado");
      setEmpleados(todos.filter((u) => u.activo).sort((a, b) => a.nombre.localeCompare(b.nombre)));

      setRecursos(await recursoApi.getAll("Disponible"));
    } catch (e: any) {
      setErrorCarga(e.message);
    } finally {
      setCargando(false);
    }
  }

  function cambiarEmpleado(empleadoId: number, marcado: boolean) {
    const nueva = marcado
      ? seleccionEmpleados.includes(empleadoId)
        ? seleccionEmpleados
        : [...seleccionEmpleados, empleadoId]
      : seleccionEmpleados.filter((x) => x !== empleadoId);
    setSeleccionEmpleados(nueva);

    // Si el líder ya no está seleccionado, el líder pasa a ser el primero de la lista
    if (liderId == null || !nueva.includes(liderId)) setLiderId(nueva.length > 0 ? nueva[0] : null);
  }

  function cambiarRecurso(recursoId: number, marcado: boolean) {
    setSeleccionRecursos((actual) =>
      marcado ? (actual.includes(recursoId) ? actual : [...actual, recursoId]) : actual.filter((x) => x !== recursoId),
    );
  }

  function mensajeConfirmacion() {
    const lider = empleados.find((e) => e.id === liderId)?.nombre ?? "-";
    let texto = `¿Asignar ${seleccionEmpleados.length} empleado(s) con ${lider} como líder y ${seleccionRecursos.length} recurso(s)?`;
    texto += " Los recursos pasan a En uso.";
    return texto;
  }

  async function pedirConfirmacion() {
    setError(null);
    if (seleccionEmpleados.length === 0) {
      setError("Elige al menos un empleado.");
      return;
    }
    if (liderId == null || !seleccionEmpleados.includes(liderId)) {
      setError("Designa un líder entre los empleados elegidos.");
      return;
    }
    if (await confirmar(mensajeConfirmacion(), "Sí, asignar")) await guardar();
  }

  async function guardar() {
    setGuardando(true);
    try {
      await reparacionApi.asignar(id, { empleadoIds: seleccionEmpleados, liderId, recursoIds: seleccionRecursos });
      (router.canGoBack() ? router.back() : router.replace(`/reporte/${id}`));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  const irAlReporte = () => (router.canGoBack() ? router.back() : router.replace(`/reporte/${id}`));

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: `Asignar Reporte ${idParam}` }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Encabezado
          kicker="Asignación de Trabajo"
          titulo={`Asignar Reporte #${idParam}`}
          descripcion={reporte ? `${reporte.categoria} · ${reporte.tipoProblema} — ${reporte.direccion}` : undefined}
        />
        <Button title="Volver" variant="secondary" onPress={irAlReporte} />

        {cargando ? (
          <Cargando />
        ) : errorCarga ? (
          <Aviso texto={errorCarga} onReintentar={() => void cargar()} />
        ) : (
          <>
            {reporte ? (
              <View style={[styles.row, { gap: 16 }]}>
                <View style={[styles.row, { gap: 6 }]}>
                  <Text style={styles.text}>Estado actual:</Text>
                  <EstadoPill estado={reporte.estado} />
                </View>
                <View style={[styles.row, { gap: 6 }]}>
                  <Text style={styles.text}>Prioridad:</Text>
                  {reporte.prioridad ? <PrioridadTag prioridad={reporte.prioridad} /> : <Text style={[styles.small, { fontWeight: "600" }]}>Sin asignar</Text>}
                </View>
              </View>
            ) : null}

            <Aviso texto={error} />

            {!puedeAsignar ? (
              <View style={{ gap: 8 }}>
                <Aviso
                  tipo="warn"
                  texto={`Solo se pueden asignar empleados a reportes verificados. Este reporte está ${reporte?.estado.toLowerCase() ?? ""}.`}
                />
                <Button title="Ir al reporte" variant="outline" onPress={irAlReporte} />
              </View>
            ) : (
              <>
                <Card>
                  <View style={[styles.row, { justifyContent: "space-between" }]}>
                    <Text style={styles.h2}>Empleados</Text>
                    <Text style={styles.small}>{seleccionEmpleados.length} seleccionados</Text>
                  </View>
                  {empleados.length === 0 ? (
                    <Text style={styles.sub}>No hay empleados activos.</Text>
                  ) : (
                    <>
                      {empleados.map((empleado) => {
                        const elegido = seleccionEmpleados.includes(empleado.id);
                        return (
                          <View
                            key={empleado.id}
                            style={{
                              gap: 8,
                              padding: 10,
                              borderRadius: 8,
                              borderWidth: 1,
                              borderColor: elegido ? colors.navy : colors.border,
                              backgroundColor: elegido ? "#eef3f9" : colors.surface,
                            }}
                          >
                            <Pressable onPress={() => cambiarEmpleado(empleado.id, !elegido)} style={[styles.row, { flexWrap: "nowrap" }]}>
                              <Avatar nombre={empleado.nombre} />
                              <View style={{ flex: 1 }}>
                                <Check label={empleado.nombre} value={elegido} onChange={(v) => cambiarEmpleado(empleado.id, v)} />
                                {empleado.cargo ? <Text style={[styles.small, { marginLeft: 30 }]}>{empleado.cargo}</Text> : null}
                              </View>
                            </Pressable>
                            {elegido ? <Radio label="Líder" value={liderId === empleado.id} onPress={() => setLiderId(empleado.id)} /> : null}
                          </View>
                        );
                      })}
                      <Text style={styles.small}>
                        Todo reporte asignado tiene exactamente un líder: dirige la reparación y es quien lo marca como solucionado.
                      </Text>
                    </>
                  )}
                </Card>

                <Card>
                  <View style={[styles.row, { justifyContent: "space-between" }]}>
                    <Text style={styles.h2}>Recursos disponibles</Text>
                    <Text style={styles.small}>{seleccionRecursos.length} seleccionados</Text>
                  </View>
                  {recursos.length === 0 ? (
                    <Text style={styles.sub}>No hay recursos disponibles.</Text>
                  ) : (
                    recursos.map((recurso) => {
                      const elegido = seleccionRecursos.includes(recurso.id);
                      return (
                        <View
                          key={recurso.id}
                          style={[
                            styles.row,
                            {
                              flexWrap: "nowrap",
                              justifyContent: "space-between",
                              padding: 10,
                              borderRadius: 8,
                              borderWidth: 1,
                              borderColor: elegido ? colors.navy : colors.border,
                              backgroundColor: elegido ? "#eef3f9" : colors.surface,
                            },
                          ]}
                        >
                          <View style={{ flex: 1 }}>
                            <Check label={recurso.nombre} value={elegido} onChange={(v) => cambiarRecurso(recurso.id, v)} />
                          </View>
                          <Text style={styles.small}>{recurso.tipo}</Text>
                        </View>
                      );
                    })
                  )}
                </Card>

                <View style={[styles.row, { flexWrap: "nowrap" }]}>
                  <Button title="Cancelar" variant="secondary" onPress={irAlReporte} style={{ flex: 1 }} />
                  <Button
                    title={guardando ? "Guardando..." : "Confirmar asignación"}
                    onPress={pedirConfirmacion}
                    disabled={guardando}
                    style={{ flex: 1 }}
                  />
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </RequiereRol>
  );
}
