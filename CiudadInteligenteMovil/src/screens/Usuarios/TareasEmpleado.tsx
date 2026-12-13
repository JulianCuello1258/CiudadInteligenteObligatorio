// Situación, tareas en curso e historial de finalizadas de un empleado.
import { Text, View } from "react-native";
import { ReporteReadDto } from "../../types";
import { fecha } from "../../constants/catalogos";
import { ReporteCard } from "../../components/Reutilizables";
import { Card, Dato, EstadoPill, styles } from "../../components/ui";
import { Pastilla } from "../../components/admin/catalogos/comunes";
import { textoResultado } from "./filtrosTareas";
import { detalleStyles as s } from "./DetalleUsuario.styles";

type Props = {
  usuarioId: number;
  enCurso: ReporteReadDto[];
  finalizadas: ReporteReadDto[];
  onVerReporte: (id: number) => void;
};

export function TareasEmpleado({ usuarioId, enCurso, finalizadas, onVerReporte }: Props) {
  return (
    <>
      <Card>
        <View style={styles.row}>
          <Text style={styles.text}>Situación:</Text>
          {enCurso.length === 0 ? (
            <Pastilla tipo="disponible" texto="Disponible" />
          ) : (
            <Pastilla tipo="en-uso" texto={`Con ${enCurso.length} ${enCurso.length === 1 ? "tarea en curso" : "tareas en curso"}`} />
          )}
        </View>
        <Text style={styles.text}>
          Finalizadas: <Text style={styles.bold}>{finalizadas.length}</Text>
        </Text>
      </Card>

      <Text style={styles.h2}>Tareas asignadas actualmente</Text>
      {enCurso.length === 0 ? (
        <Card>
          <Text style={styles.sub}>No tiene tareas en curso.</Text>
        </Card>
      ) : null}
      {enCurso.map((reporte) => (
        <ReporteCard key={reporte.id} reporte={reporte} onVerDetalle={onVerReporte} empleadoId={usuarioId} />
      ))}

      <Text style={styles.h2}>Historial de reportes finalizados</Text>
      {finalizadas.length === 0 ? (
        <Card>
          <Text style={styles.sub}>Aún no finalizó ningún reporte.</Text>
        </Card>
      ) : (
        finalizadas.map((r) => (
          <Card key={r.id}>
            <View style={[styles.row, s.entre]}>
              <Text style={s.numero} onPress={() => onVerReporte(r.id)}>
                #{r.id}
              </Text>
              <EstadoPill estado={r.estado} />
            </View>
            <View>
              <Text style={styles.bold}>{r.categoria}</Text>
              <Text style={styles.small}>{r.tipoProblema}</Text>
            </View>
            <View style={s.datos}>
              <Dato label="Asignado" valor={fecha(r.fechaRegistro)} />
              <Dato label="Solucionado" valor={r.fechaSolucion ? fecha(r.fechaSolucion) : "-"} />
              <Dato label="Resultado" valor={textoResultado(r)} />
            </View>
          </Card>
        ))
      )}
    </>
  );
}
