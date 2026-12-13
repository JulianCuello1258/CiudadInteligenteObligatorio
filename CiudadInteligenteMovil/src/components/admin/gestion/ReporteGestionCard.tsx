// Una fila de la tabla de Gestión de Reportes (Admin/GestionReportes.razor) convertida en tarjeta.
import { Text, View } from "react-native";
import { fecha } from "../../../constants/catalogos";
// Las mismas reglas que usan el detalle y la pantalla de asignar
import { sinVerificar } from "../../detalle/gestion/reglas";
import { puedeAsignar } from "../../../screens/Gestion/asignacion";
import { ReporteReadDto } from "../../../types";
import { local } from "./ReporteGestionCard.styles";
import { Button, Card, Dato, EstadoPill, PrioridadTag, styles, Tag } from "../../ui";


export function ReporteGestionCard({
  reporte: r,
  onGestionar,
  onAsignar,
}: {
  reporte: ReporteReadDto;
  onGestionar: () => void;
  onAsignar: () => void;
}) {
  return (
    <Card>
      <View style={[styles.row, local.entre]}>
        <Text style={[styles.small, local.numero]}>#{r.id}</Text>
        <Text style={styles.small}>{fecha(r.fechaRegistro)}</Text>
      </View>
      <View>
        <Text style={styles.h2}>{r.categoria}</Text>
        <Text style={styles.small}>{r.tipoProblema}</Text>
      </View>
      <View style={[styles.row, local.fila]}>
        {r.prioridad ? <PrioridadTag prioridad={r.prioridad} /> : <Text style={[styles.small, local.sinAsignar]}>Sin asignar</Text>}
        <EstadoPill estado={r.estado} />
        {r.reabierto ? <Tag texto="Reabierto" tipo="warn" /> : null}
        {r.reportePrincipalId ? <Tag texto={`Duplicado de #${r.reportePrincipalId}`} /> : null}
      </View>
      <View style={local.datos}>
        <Dato label="Ubicación" valor={r.direccion} />
        <Dato label="Autor" valor={r.autor} />
      </View>
      <View style={[styles.row, local.sinWrap]}>
        <Button title={sinVerificar(r) ? "Verificar" : "Gestionar"} variant="outline" onPress={onGestionar} style={local.boton} />
        {puedeAsignar(r) ? <Button title="Asignar" variant="secondary" onPress={onAsignar} style={local.boton} /> : null}
      </View>
    </Card>
  );
}
