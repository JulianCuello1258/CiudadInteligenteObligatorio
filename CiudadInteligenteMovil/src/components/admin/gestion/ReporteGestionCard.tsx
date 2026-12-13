// Una fila de la tabla de Gestión de Reportes (Admin/GestionReportes.razor) convertida en tarjeta.
import { Text, View } from "react-native";
import { EstadosEnCurso, fecha, Reportado } from "../../../constants/catalogos";
import { ReporteReadDto } from "../../../types";
import { Button, Card, colors, Dato, EstadoPill, PrioridadTag, styles, Tag } from "../../ui";

// Un reporte nuevo está sin verificar mientras no tenga prioridad
export function sinVerificar(r: ReporteReadDto) {
  return r.estado === Reportado && !r.prioridad && !r.reportePrincipalId;
}

// Se asigna un reporte verificado (con prioridad) que Aún no terminó
export function puedeAsignar(r: ReporteReadDto) {
  return !!r.prioridad && EstadosEnCurso.includes(r.estado) && !r.reportePrincipalId;
}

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
      <View style={[styles.row, { justifyContent: "space-between" }]}>
        <Text style={[styles.small, { fontWeight: "700", color: colors.blue }]}>#{r.id}</Text>
        <Text style={styles.small}>{fecha(r.fechaRegistro)}</Text>
      </View>
      <View>
        <Text style={styles.h2}>{r.categoria}</Text>
        <Text style={styles.small}>{r.tipoProblema}</Text>
      </View>
      <View style={[styles.row, { gap: 12 }]}>
        {r.prioridad ? <PrioridadTag prioridad={r.prioridad} /> : <Text style={[styles.small, { fontWeight: "600" }]}>Sin asignar</Text>}
        <EstadoPill estado={r.estado} />
        {r.reabierto ? <Tag texto="Reabierto" tipo="warn" /> : null}
        {r.reportePrincipalId ? <Tag texto={`Duplicado de #${r.reportePrincipalId}`} /> : null}
      </View>
      <View style={{ gap: 2 }}>
        <Dato label="Ubicación" valor={r.direccion} />
        <Dato label="Autor" valor={r.autor} />
      </View>
      <View style={[styles.row, { flexWrap: "nowrap" }]}>
        <Button title={sinVerificar(r) ? "Verificar" : "Gestionar"} variant="outline" onPress={onGestionar} style={{ flex: 1 }} />
        {puedeAsignar(r) ? <Button title="Asignar" variant="secondary" onPress={onAsignar} style={{ flex: 1 }} /> : null}
      </View>
    </Card>
  );
}
