// Ficha de un empleado con sus tareas en curso y finalizadas (Pages/Admin/Usuarios/DetalleEmpleado.razor)
import { ScrollView, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useUsuario } from "../../hooks/useUsuario";
import { RequiereRol } from "../../components/Reutilizables";
import { Aviso, Button, Cargando, Encabezado, styles } from "../../components/ui";
import { DatosEmpleado } from "./DatosEmpleado";
import { TareasEmpleado } from "./TareasEmpleado";
import { tareasEnCurso, tareasFinalizadas } from "./filtrosTareas";
import { detalleStyles as s } from "./DetalleUsuario.styles";

export default function DetalleUsuarioScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const usuarioId = Number(id);
  const { usuario, tareas, errorTareas, cargando, error, recargar } = useUsuario(usuarioId);

  const verReporte = (reporteId: number) => router.push(`/reporte/${reporteId}`);

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: `Empleado ${usuarioId}` }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Encabezado kicker="Empleado" titulo={usuario?.nombre ?? `Usuario N° ${usuarioId}`} />
        <View style={[styles.row, s.botones]}>
          <Button
            title="Editar"
            style={s.boton}
            onPress={() => router.push({ pathname: "/admin/usuarios/editar", params: { id: String(usuarioId) } })}
          />
          <Button title="Volver al listado" variant="secondary" style={s.boton} onPress={() => router.dismissTo("/admin/usuarios")} />
        </View>

        {cargando ? (
          <Cargando />
        ) : error != null ? (
          <Aviso texto={error} onReintentar={() => void recargar()} />
        ) : usuario != null ? (
          <>
            <DatosEmpleado usuario={usuario} />
            {errorTareas != null ? (
              <Aviso tipo="warn" texto={errorTareas} />
            ) : (
              <TareasEmpleado
                usuarioId={usuarioId}
                enCurso={tareasEnCurso(tareas, usuarioId)}
                finalizadas={tareasFinalizadas(tareas)}
                onVerReporte={verReporte}
              />
            )}
          </>
        ) : null}
      </ScrollView>
    </RequiereRol>
  );
}
