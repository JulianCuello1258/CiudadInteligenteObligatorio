// Asignar Reporte (Pages/Admin/AsignarReporte.razor)
// El administrador elige los empleados (con un líder) y los recursos disponibles para un reporte verificado.
import { ScrollView, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { useAsignar } from "../../hooks/useAsignar";
import { RequiereRol } from "../../components/Reutilizables";
import { Aviso, Button, Cargando, Encabezado, EstadoPill, PrioridadTag, styles } from "../../components/ui";
import { EmpleadosAsignar } from "./EmpleadosAsignar";
import { RecursosAsignar } from "./RecursosAsignar";
import { asignarStyles as s } from "./Asignar.styles";

export default function AsignarScreen() {
  const { id: idParam } = useLocalSearchParams<{ id: string }>();
  const a = useAsignar(Number(idParam));
  const { reporte } = a;

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: `Asignar Reporte ${idParam}` }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Encabezado
          kicker="Asignación de Trabajo"
          titulo={`Asignar Reporte #${idParam}`}
          descripcion={reporte ? `${reporte.categoria} · ${reporte.tipoProblema} — ${reporte.direccion}` : undefined}
        />
        <Button title="Volver" variant="secondary" onPress={a.irAlReporte} />

        {a.cargando ? (
          <Cargando />
        ) : a.errorCarga ? (
          <Aviso texto={a.errorCarga} onReintentar={() => void a.recargar()} />
        ) : (
          <>
            {reporte ? (
              <View style={[styles.row, s.estados]}>
                <View style={[styles.row, s.estado]}>
                  <Text style={styles.text}>Estado actual:</Text>
                  <EstadoPill estado={reporte.estado} />
                </View>
                <View style={[styles.row, s.estado]}>
                  <Text style={styles.text}>Prioridad:</Text>
                  {reporte.prioridad ? (
                    <PrioridadTag prioridad={reporte.prioridad} />
                  ) : (
                    <Text style={[styles.small, s.semibold]}>Sin asignar</Text>
                  )}
                </View>
              </View>
            ) : null}

            <Aviso texto={a.error} />

            {!a.puedeAsignar ? (
              <View style={s.aviso}>
                <Aviso
                  tipo="warn"
                  texto={`Solo se pueden asignar empleados a reportes verificados. Este reporte está ${reporte?.estado.toLowerCase() ?? ""}.`}
                />
                <Button title="Ir al reporte" variant="outline" onPress={a.irAlReporte} />
              </View>
            ) : (
              <>
                <EmpleadosAsignar
                  empleados={a.empleados}
                  seleccion={a.seleccionEmpleados}
                  liderId={a.liderId}
                  onCambiar={a.cambiarEmpleado}
                  onLider={a.setLiderId}
                />
                <RecursosAsignar recursos={a.recursos} seleccion={a.seleccionRecursos} onCambiar={a.cambiarRecurso} />
                <View style={[styles.row, s.botones]}>
                  <Button title="Cancelar" variant="secondary" onPress={a.irAlReporte} style={s.boton} />
                  <Button
                    title={a.guardando ? "Guardando..." : "Confirmar asignación"}
                    onPress={() => void a.pedirConfirmacion()}
                    disabled={a.guardando}
                    style={s.boton}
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
