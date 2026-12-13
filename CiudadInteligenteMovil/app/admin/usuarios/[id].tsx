// Ficha de un empleado con sus tareas en curso y finalizadas (Pages/Admin/Usuarios/DetalleEmpleado.razor)
import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { reparacionApi, usuarioApi } from "../../../src/services";
import { ReporteReadDto, UsuarioReadDto } from "../../../src/types";
import { ReporteCard, RequiereRol } from "../../../src/components/Reutilizables";
import { EstadosEnCurso, fecha, Solucionado } from "../../../src/constants/catalogos";
import { ActivoPill, Aviso, Button, Card, Cargando, colors, Dato, Encabezado, EstadoPill, styles } from "../../../src/components/ui";
import { Avatar, Pastilla } from "../../../src/components/admin/catalogos/comunes";

export default function DetalleEmpleado() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const usuarioId = Number(id);

  const [usuario, setUsuario] = useState<UsuarioReadDto | null>(null);
  const [tareas, setTareas] = useState<ReporteReadDto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorTareas, setErrorTareas] = useState<string | null>(null);

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      setUsuario(await usuarioApi.getById(usuarioId));
      await cargarTareas();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  // Separado para que, si falla, igual se vean los datos del empleado.
  // Se piden de una vez todas sus tareas (en curso e historial).
  async function cargarTareas() {
    setErrorTareas(null);
    try {
      const resultado = await reparacionApi.tareas(usuarioId, 1, 200);
      setTareas(resultado.items);
    } catch (e: any) {
      setErrorTareas(e.message);
    }
  }

  useFocusEffect(
    useCallback(() => {
      void cargar();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [usuarioId]),
  );

  // En curso = Reportado o En proceso, y el empleado sigue asignado. Finalizadas = solucionadas (con fecha y resultado).
  const enCurso = tareas.filter(
    (t) => EstadosEnCurso.includes(t.estado) && t.empleados.some((e) => e.empleadoId === usuarioId),
  );
  const finalizadas = tareas
    .filter((t) => t.estado === Solucionado)
    .sort((a, b) => (b.fechaSolucion ? new Date(b.fechaSolucion).getTime() : 0) - (a.fechaSolucion ? new Date(a.fechaSolucion).getTime() : 0));

  const verReporte = (reporteId: number) => router.push(`/reporte/${reporteId}`);

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: `Empleado ${usuarioId}` }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Encabezado kicker="Empleado" titulo={usuario?.nombre ?? `Usuario N° ${usuarioId}`} />
        <View style={[styles.row, { flexWrap: "nowrap" }]}>
          <Button
            title="Editar"
            style={{ flex: 1 }}
            onPress={() => router.push({ pathname: "/admin/usuarios/editar", params: { id: String(usuarioId) } })}
          />
          <Button title="Volver al listado" variant="secondary" style={{ flex: 1 }} onPress={() => router.dismissTo("/admin/usuarios")} />
        </View>

        {cargando ? (
          <Cargando />
        ) : error != null ? (
          <Aviso texto={error} onReintentar={() => void cargar()} />
        ) : usuario != null ? (
          <>
            <Card style={{ borderTopWidth: 4, borderTopColor: colors.gold }}>
              <View style={[styles.row, { justifyContent: "space-between" }]}>
                <View style={styles.row}>
                  <Avatar nombre={usuario.nombre} />
                  <Text style={styles.h2}>Datos del empleado</Text>
                </View>
                <ActivoPill activo={usuario.activo} />
              </View>
              <View style={{ gap: 2 }}>
                <Dato label="Email" valor={usuario.email} />
                <Dato label="Rol" valor={usuario.rol} />
                <Dato label="Área" valor={usuario.area || "-"} />
                <Dato label="Cargo" valor={usuario.cargo || "-"} />
                <Dato label="Registrado" valor={fecha(usuario.fechaRegistro)} />
              </View>
            </Card>

            {errorTareas != null ? (
              <Aviso tipo="warn" texto={errorTareas} />
            ) : (
              <>
                <Card>
                  <View style={styles.row}>
                    <Text style={styles.text}>Situación:</Text>
                    {enCurso.length === 0 ? (
                      <Pastilla tipo="disponible" texto="Disponible" />
                    ) : (
                      <Pastilla
                        tipo="en-uso"
                        texto={`Con ${enCurso.length} ${enCurso.length === 1 ? "tarea en curso" : "tareas en curso"}`}
                      />
                    )}
                  </View>
                  <Text style={styles.text}>
                    Finalizadas: <Text style={styles.bold}>{finalizadas.length}</Text>
                  </Text>
                </Card>

                <Text style={styles.h2}>Tareas asignadas actualmente</Text>
                {enCurso.length === 0 ? (
                  <Card>
                    <Text style={styles.sub}>No tiene tareas en curso.</Text>
                  </Card>
                ) : null}
                {enCurso.map((reporte) => (
                  <ReporteCard key={reporte.id} reporte={reporte} onVerDetalle={verReporte} empleadoId={usuarioId} />
                ))}

                <Text style={styles.h2}>Historial de reportes finalizados</Text>
                {finalizadas.length === 0 ? (
                  <Card>
                    <Text style={styles.sub}>Aún no finalizó ningún reporte.</Text>
                  </Card>
                ) : (
                  finalizadas.map((r) => (
                    <Card key={r.id}>
                      <View style={[styles.row, { justifyContent: "space-between" }]}>
                        <Text style={{ color: colors.blue, fontWeight: "700", fontSize: 15 }} onPress={() => verReporte(r.id)}>
                          #{r.id}
                        </Text>
                        <EstadoPill estado={r.estado} />
                      </View>
                      <View>
                        <Text style={styles.bold}>{r.categoria}</Text>
                        <Text style={styles.small}>{r.tipoProblema}</Text>
                      </View>
                      <View style={{ gap: 2 }}>
                        <Dato label="Asignado" valor={fecha(r.fechaRegistro)} />
                        <Dato label="Solucionado" valor={r.fechaSolucion ? fecha(r.fechaSolucion) : "-"} />
                        <Dato
                          label="Resultado"
                          valor={r.resultadoEsperado == null ? "-" : r.resultadoEsperado ? "El esperado" : "No fue el esperado"}
                        />
                      </View>
                    </Card>
                  ))
                )}
              </>
            )}
          </>
        ) : null}
      </ScrollView>
    </RequiereRol>
  );
}
