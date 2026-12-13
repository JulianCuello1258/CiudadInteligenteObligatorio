// Informe de jornada (Pages/Empleado/CargarInforme.razor): trabajo realizado, dificultades
// (y cómo se abordaron), recursos utilizados y fotos. Antes de enviarlo se pide una confirmación.
// Una vez enviado no se borra: si tiene un error, se carga una versión nueva
// (?reemplaza=N° del informe) y la anterior se conserva.
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { useInformeJornada } from "../../hooks/useInformeJornada";
import { Aviso, Button, Cargando, Encabezado, styles } from "../../components/ui";
import { RequiereRol } from "../../components";
import { InformeForm } from "./InformeForm";
import { reemplazaDeParametro } from "./informeLogica";

export default function InformeScreen() {
  const { id, reemplaza } = useLocalSearchParams<{ id: string; reemplaza?: string }>();
  return (
    <>
      <Stack.Screen options={{ title: "Informe de Jornada" }} />
      <RequiereRol roles={["Empleado"]}>
        <Contenido id={Number(id)} reemplaza={reemplazaDeParametro(reemplaza)} />
      </RequiereRol>
    </>
  );
}

function Contenido({ id, reemplaza }: { id: number; reemplaza: number | null }) {
  const f = useInformeJornada(id, reemplaza);

  return (
    // El teclado no tapa los campos (como en Login y Registro)
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Encabezado
          kicker="Informe del día"
          titulo={`${reemplaza != null ? "Corregir informe" : "Informe de jornada"} — Reporte #${id}`}
          descripcion="Cuenta qué se hizo hoy y agrega fotos del trabajo."
        />
        <Button title="Volver a la tarea" variant="secondary" onPress={f.cancelar} />

        {f.cargando ? (
          <Cargando />
        ) : f.errorCarga != null ? (
          <Aviso texto={f.errorCarga} />
        ) : (
          <>
            {reemplaza != null ? (
              <Aviso
                tipo="info"
                texto='Vas a cargar una nueva versión del informe. La versión anterior no se borra: queda guardada como "versión anterior".'
              />
            ) : null}
            <Aviso texto={f.error} />
            <InformeForm informe={f.informe} set={f.set} errores={f.errores} fotos={f.fotos} setFotos={f.setFotos} enviando={f.enviando} onCancelar={f.cancelar} onEnviar={f.pedirConfirmacion} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
