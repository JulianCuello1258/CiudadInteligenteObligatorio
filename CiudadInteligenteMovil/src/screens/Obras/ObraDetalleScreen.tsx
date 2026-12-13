// Detalle de una obra, vincular reportes e historial (Pages/Admin/Obras/DetalleObra.razor)
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { RequiereRol, ReporteCard } from "../../components/Reutilizables";
import { Aviso, Button, Card, Cargando, Encabezado, styles } from "../../components/ui";
import { useObra } from "../../hooks/useObra";
import { estilos } from "./ObraDetalle.styles";
import { DatosObraCard, HistorialCard, VincularCard } from "./ObraDetalleSecciones";

export default function ObraDetalleScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const obraId = Number(id);
  const d = useObra(obraId);
  const obra = d.datos?.obra;

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: `Obra ${obraId}` }} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Encabezado kicker="Detalle de la obra" titulo={obra?.nombre ?? `Obra N° ${obraId}`} />
          <View style={[styles.row, estilos.filaNoWrap]}>
            <Button
              title="Editar"
              style={estilos.mitad}
              onPress={() => router.push({ pathname: "/admin/obras/editar", params: { id: String(obraId) } })}
            />
            <Button title="Volver al listado" variant="secondary" style={estilos.mitad} onPress={() => router.dismissTo("/admin/obras")} />
          </View>

          {d.cargando ? (
            <Cargando />
          ) : d.error != null ? (
            <Aviso texto={d.error} onReintentar={() => void d.recargar()} />
          ) : obra != null ? (
            <>
              <DatosObraCard obra={obra} />
              <VincularCard
                reporte={d.reporteAVincular}
                onCambiar={d.setReporteAVincular}
                vinculando={d.vinculando}
                error={d.errorVincular}
                onVincular={() => void d.vincular()}
              />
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
              <HistorialCard historial={d.historialOrdenado} errorHistorial={d.datos?.errorHistorial ?? null} />
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </RequiereRol>
  );
}
