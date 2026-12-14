import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { FotoParaIA } from "../../components/reportes/FotoParaIA";
import { SugerenciaIA } from "../../components/reportes/SugerenciaIA";
import { Aviso, Button, Card, styles, Tag } from "../../components/ui";
import { useNuevoReporte } from "../../hooks/useNuevoReporte";
import { CamposReporte } from "./CamposReporte";
import { nuevoReporteStyles as s } from "./NuevoReporte.styles";

export function FormularioReporte({ onCreado }: { onCreado: () => void }) {
  const router = useRouter();
  const n = useNuevoReporte(onCreado);

  return (
    // El teclado no tapa los campos (como en Login y Registro)
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={s.encabezado}>
          <Text style={styles.kicker}>Nuevo reporte</Text>
          <Text style={styles.title}>Crear Reporte</Text>
          <Text style={styles.sub}>Cuéntanos qué problema hay y dónde está.</Text>
        </View>
        <Button title="Volver a mis reportes" variant="secondary" onPress={() => router.push("/mis-reportes")} />

        <Aviso texto={n.mensaje} />

        <Card>
          <View style={[styles.row, s.entreExtremos]}>
            <Text style={styles.h2}>Completar con una foto (opcional)</Text>
            <Tag texto="IA" tipo="gold" />
          </View>
          <Text style={styles.label}>Foto del problema</Text>
          <FotoParaIA onElegida={n.analizarFoto} disabled={n.analizando} />
          <Text style={styles.small}>
            Sube una foto (hasta 10 MB) y la IA completa el formulario por ti. Después puedes cambiar lo que quieras.
          </Text>
          {n.analizando ? <Aviso tipo="info" texto="Analizando imagen..." /> : null}
          {n.sugerencia ? (
            <SugerenciaIA
              sugerencia={n.sugerencia}
              categorias={n.categorias}
              onAceptar={n.aceptarSugerencia}
              onDescartar={n.descartarSugerencia}
            />
          ) : null}
          {n.sugerenciaAplicada ? <Aviso tipo="success" texto="La IA completó el formulario. Revisa los datos antes de enviar." /> : null}
          {n.errorIA ? <Aviso tipo="warn" texto={n.errorIA} /> : null}
        </Card>

        <Card>
          <CamposReporte n={n} />
          <View style={[styles.row, s.alFinal]}>
            <Button title="Cancelar" variant="secondary" onPress={() => router.push("/mis-reportes")} />
            <Button title={n.guardando ? "Enviando..." : "Enviar reporte"} disabled={n.guardando} onPress={n.guardarReporte} />
          </View>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
