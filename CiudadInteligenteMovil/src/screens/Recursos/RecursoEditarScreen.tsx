// Alta y edición de un recurso (Pages/Admin/Recursos/EditarRecurso.razor).
// La misma pantalla sirve para crear (sin id) y para editar (con id).
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { RequiereRol } from "../../components/Reutilizables";
import { Aviso, Button, Cargando, Encabezado, styles } from "../../components/ui";
import { useEditarRecurso } from "../../hooks/useEditarRecurso";
import { RecursoEditarCampos } from "./RecursoEditarCampos";

export default function RecursoEditarScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const recursoId = id ? Number(id) : 0;
  const esNuevo = recursoId === 0;
  const f = useEditarRecurso(recursoId);

  const volver = () => router.dismissTo("/admin/recursos");
  async function onGuardar() {
    if (await f.guardar()) volver();
  }

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: esNuevo ? "Nuevo Recurso" : "Editar Recurso" }} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Encabezado
            kicker="Recursos"
            titulo={esNuevo ? "Nuevo Recurso" : `Editar Recurso N° ${recursoId}`}
            descripcion="Los recursos disponibles se pueden asignar a los reportes."
          />
          <Button title="Volver al listado" variant="secondary" onPress={volver} />

          {f.cargando ? (
            <Cargando />
          ) : (
            <>
              <Aviso texto={f.error} />
              <RecursoEditarCampos
                recurso={f.recurso}
                errores={f.errores}
                cambiar={f.cambiar}
                guardando={f.guardando}
                onCancelar={volver}
                onGuardar={() => void onGuardar()}
                onVerReporte={(reporteId) => router.push(`/reporte/${reporteId}`)}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </RequiereRol>
  );
}
