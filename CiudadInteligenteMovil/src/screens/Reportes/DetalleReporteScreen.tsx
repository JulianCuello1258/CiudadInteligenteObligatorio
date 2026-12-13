// Detalle de un reporte (Pages/Reportes/DetalleReporte.razor).
// Lo ven todos los roles; cada uno ve sus datos y acciones:
//  - Administrador: autor, autor de las fotos, verificar fotos y "Gestión del reporte"
//  - Empleado del equipo: autor de las fotos y acceso a su tarea
//  - Autor (o administrador): confirmar la solución o reabrir el reporte
import { ScrollView, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Aviso, Button, Cargando, Encabezado, styles } from "../../components/ui";
import { RequiereRol } from "../../components/Reutilizables";
import { useDetalleReporte } from "../../hooks/useDetalleReporte";
import { rutaVolver } from "./detalleReporte.logica";
import { FichaReporte } from "./FichaReporte";

export default function DetalleReporteScreen() {
  const { id: idParam } = useLocalSearchParams<{ id: string }>();
  const id = Number(idParam);
  return (
    <>
      <Stack.Screen options={{ title: `Reporte #${id}` }} />
      <RequiereRol>
        <Detalle id={id} />
      </RequiereRol>
    </>
  );
}

function Detalle({ id }: { id: number }) {
  const router = useRouter();
  const d = useDetalleReporte(id);
  const { reporte } = d;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Encabezado kicker="Detalle del reporte" titulo={`Reporte ${id}`} />
      <View style={styles.row}>
        {reporte && d.esAdministrador && d.puedeAsignar ? (
          <Button title="Asignar empleados y recursos" onPress={() => router.push(`/admin/asignar/${reporte.id}`)} />
        ) : null}
        {d.esDelEquipo ? <Button title="Ir a mi tarea" onPress={() => router.push(`/tarea/${id}`)} /> : null}
        <Button title="Volver al listado" variant="secondary" onPress={() => router.push(rutaVolver(d))} />
      </View>

      {/* Al recargar después de una acción se sigue viendo la ficha (y los mensajes de cada formulario) */}
      {d.cargando && !reporte ? (
        <Cargando />
      ) : d.error ? (
        <Aviso texto={d.error} onReintentar={() => void d.cargar()} />
      ) : reporte ? (
        <FichaReporte d={d} reporte={reporte} />
      ) : null}
    </ScrollView>
  );
}
