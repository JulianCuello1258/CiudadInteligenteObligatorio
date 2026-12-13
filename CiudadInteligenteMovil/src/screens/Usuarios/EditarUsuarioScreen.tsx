// Alta y edición de un usuario (Pages/Admin/Usuarios/EditarUsuario.razor).
// Crear usa UsuarioCreateDto (con email y contraseña). Editar usa UsuarioUpdateDto (sin email ni contraseña).
import { KeyboardAvoidingView, Platform, ScrollView, Text } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { useEditarUsuario } from "../../hooks/useEditarUsuario";
import { RequiereRol } from "../../components/Reutilizables";
import { Aviso, Button, Card, Cargando, Encabezado, styles } from "../../components/ui";
import { FormNuevoUsuario } from "./FormNuevoUsuario";
import { FormEdicionUsuario } from "./FormEdicionUsuario";
import { editarStyles as s } from "./EditarUsuario.styles";

export default function EditarUsuarioScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const usuarioId = id ? Number(id) : 0;
  const f = useEditarUsuario(usuarioId);

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: f.esNuevo ? "Nuevo Usuario" : "Editar Usuario" }} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Encabezado
            kicker="Usuarios"
            titulo={f.esNuevo ? "Nuevo Usuario" : `Editar Usuario N° ${usuarioId}`}
            descripcion={
              f.esNuevo
                ? "Crea empleados y administradores. Los ciudadanos se registran solos."
                : "El correo y la contraseña no se cambian aquí. Los cambios de rol, área o cargo quedan registrados."
            }
          />
          <Button title="Volver al listado" variant="secondary" onPress={f.volver} />

          {f.cargando ? (
            <Cargando />
          ) : (
            <>
              <Aviso texto={f.error} />
              <Card style={s.card}>
                <Text style={styles.h2}>Datos del usuario</Text>
                {f.esNuevo ? (
                  <FormNuevoUsuario
                    nuevo={f.nuevo}
                    errores={f.errores}
                    guardando={f.guardando}
                    setN={f.setN}
                    onCancelar={f.volver}
                    onCrear={() => void f.crear()}
                  />
                ) : (
                  <FormEdicionUsuario
                    email={f.email}
                    edicion={f.edicion}
                    errores={f.errores}
                    guardando={f.guardando}
                    setE={f.setE}
                    setActivo={f.setActivo}
                    onCancelar={f.volver}
                    onGuardar={() => void f.actualizar()}
                  />
                )}
              </Card>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </RequiereRol>
  );
}
