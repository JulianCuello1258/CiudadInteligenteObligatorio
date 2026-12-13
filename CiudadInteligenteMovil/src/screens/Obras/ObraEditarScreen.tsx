// Alta y edición de una obra (Pages/Admin/Obras/EditarObra.razor).
// La misma pantalla sirve para crear (sin id) y para editar (con id).
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { RequiereRol } from "../../components/Reutilizables";
import { Aviso, Button, Cargando, Encabezado, styles } from "../../components/ui";
import { useEditarObra } from "../../hooks/useEditarObra";
import { ObraEditarCampos } from "./ObraEditarCampos";

export default function ObraEditarScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const obraId = id ? Number(id) : 0;
  const esNueva = obraId === 0;
  const f = useEditarObra(obraId);

  const volver = () => router.dismissTo("/admin/obras");
  async function onGuardar() {
    if (await f.guardar()) volver();
  }

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: esNueva ? "Nueva Obra" : "Editar Obra" }} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Encabezado
            kicker="Obras Públicas"
            titulo={esNueva ? "Nueva Obra" : `Editar Obra N° ${obraId}`}
            descripcion="Datos de la obra, fechas y departamento responsable."
          />
          <Button title="Volver al listado" variant="secondary" onPress={volver} />

          {f.cargando ? (
            <Cargando />
          ) : (
            <>
              <Aviso texto={f.error} />
              <ObraEditarCampos
                obra={f.obra}
                errores={f.errores}
                cambiar={f.cambiar}
                guardando={f.guardando}
                onCancelar={volver}
                onGuardar={() => void onGuardar()}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </RequiereRol>
  );
}
