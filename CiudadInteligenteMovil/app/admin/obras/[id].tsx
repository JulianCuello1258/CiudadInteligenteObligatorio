// Detalle de una obra, vincular reportes e historial (Pages/Admin/Obras/DetalleObra.razor)
import { useCallback, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { auditoriaApi, obraApi } from "../../../src/services";
import { ObraDto, RegistroAuditoriaReadDto } from "../../../src/types";
import { ReporteCard, RequiereRol } from "../../../src/components/Reutilizables";
import { Aviso, Button, Card, Cargando, colors, Dato, Encabezado, EstadoPill, Field, styles } from "../../../src/components/ui";
import { fechaHora } from "../../../src/constants/catalogos";
import { fechaDia } from "../../../src/components/admin/catalogos/comunes";

export default function DetalleObra() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const obraId = Number(id);

  const [obra, setObra] = useState<ObraDto | null>(null);
  const [historial, setHistorial] = useState<RegistroAuditoriaReadDto[]>([]);
  const [errorHistorial, setErrorHistorial] = useState<string | null>(null);
  const [reporteAVincular, setReporteAVincular] = useState("");
  const [cargando, setCargando] = useState(true);
  const [vinculando, setVinculando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorVincular, setErrorVincular] = useState<string | null>(null);

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      setObra(await obraApi.getById(obraId));
      await cargarHistorial();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  // Si falla, la ficha de la obra igual se muestra
  async function cargarHistorial() {
    setErrorHistorial(null);
    try {
      const pagina = await auditoriaApi.buscar(1, 100, "Obra", obraId);
      setHistorial(pagina.items);
    } catch {
      setErrorHistorial("No se pudo cargar el historial.");
    }
  }

  useFocusEffect(
    useCallback(() => {
      void cargar();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [obraId]),
  );

  async function vincular() {
    setErrorVincular(null);
    const numero = /^\d+$/.test(reporteAVincular.trim()) ? Number(reporteAVincular.trim()) : 0;
    if (numero <= 0) {
      setErrorVincular("Ingresa un número de reporte válido.");
      return;
    }

    setVinculando(true);
    try {
      await obraApi.vincularReporte(obraId, numero);
      setReporteAVincular("");
      await cargar();
    } catch (e: any) {
      setErrorVincular(e.message);
    } finally {
      setVinculando(false);
    }
  }

  const historialOrdenado = [...historial].sort(
    (a, b) => new Date(a.fechaRegistro).getTime() - new Date(b.fechaRegistro).getTime(),
  );

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: `Obra ${obraId}` }} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Encabezado kicker="Detalle de la obra" titulo={obra?.nombre ?? `Obra N° ${obraId}`} />
          <View style={[styles.row, { flexWrap: "nowrap" }]}>
            <Button
              title="Editar"
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: "/admin/obras/editar", params: { id: String(obraId) } })}
            />
            <Button title="Volver al listado" variant="secondary" style={{ flex: 1 }} onPress={() => router.dismissTo("/admin/obras")} />
          </View>

          {cargando ? (
            <Cargando />
          ) : error != null ? (
            <Aviso texto={error} onReintentar={() => void cargar()} />
          ) : obra != null ? (
            <>
              <Card style={{ borderTopWidth: 4, borderTopColor: colors.gold }}>
                <View style={[styles.row, { justifyContent: "space-between" }]}>
                  <Text style={styles.h2}>Datos de la obra</Text>
                  <EstadoPill estado={obra.estado} />
                </View>
                <View style={{ gap: 2 }}>
                  <Dato label="Ubicación" valor={obra.ubicacion} />
                  <Dato label="Responsable" valor={obra.responsable} />
                  <Dato label="Inicio" valor={fechaDia(obra.fechaInicio)} />
                  <Dato label="Fin estimado" valor={fechaDia(obra.finEstimado)} />
                </View>
              </Card>

              <Card>
                <Text style={styles.h2}>Vincular un reporte a esta obra</Text>
                <Aviso texto={errorVincular} />
                <Field
                  label="N° de reporte"
                  placeholder="N° de reporte"
                  keyboardType="number-pad"
                  value={reporteAVincular}
                  onChangeText={setReporteAVincular}
                />
                <Button title="Vincular" disabled={vinculando} onPress={vincular} />
                <Text style={styles.small}>
                  Úsalo cuando varios reportes se resuelven con la misma obra (por ejemplo, muchos baches en una calle que se va a
                  repavimentar).
                </Text>
              </Card>

              <Text style={styles.text}>
                Reportes vinculados: <Text style={styles.bold}>{obra.reportes.length}</Text>
              </Text>

              {obra.reportes.length === 0 ? (
                <Card>
                  <Text style={styles.sub}>Aún no hay reportes vinculados.</Text>
                </Card>
              ) : null}
              {obra.reportes.map((reporte) => (
                <ReporteCard key={reporte.id} reporte={reporte} mostrarAutor onVerDetalle={(rid) => router.push(`/reporte/${rid}`)} />
              ))}

              {/* Los cambios de estado de la obra quedan en el historial (registro de auditoría) */}
              <Text style={styles.h2}>Historial de la obra</Text>
              <Card>
                {historialOrdenado.length === 0 ? (
                  <Text style={styles.sub}>{errorHistorial ?? "Sin cambios registrados."}</Text>
                ) : null}
                {historialOrdenado.map((h) => (
                  <View key={h.id} style={{ borderLeftWidth: 3, borderLeftColor: colors.sky, paddingLeft: 10, gap: 2 }}>
                    <Text style={styles.text}>
                      <Text style={styles.bold}>{fechaHora(h.fechaRegistro)}</Text> · {h.accion} · {h.usuario}
                    </Text>
                    {h.valorAnterior || h.valorNuevo ? (
                      <Text style={styles.small}>
                        {h.valorAnterior} → {h.valorNuevo}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </Card>
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </RequiereRol>
  );
}
