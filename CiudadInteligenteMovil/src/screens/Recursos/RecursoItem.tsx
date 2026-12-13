// Tarjeta de un recurso en el listado: estado, tipo, reporte donde se usa y acciones.
import { Text, View } from "react-native";
import { RecursoDto } from "../../types";
import { Button, Card, Dato, EstadoPill, styles } from "../../components/ui";
import { estilos } from "./RecursosLista.styles";

type Props = {
  recurso: RecursoDto;
  onVerReporte: (reporteId: number) => void;
  onEditar: () => void;
  onDarDeBaja: () => void;
};

export function RecursoItem({ recurso, onVerReporte, onEditar, onDarDeBaja }: Props) {
  const enUso = recurso.estado === "En uso";
  const reporteId = recurso.reporteId;
  return (
    <Card>
      <View style={[styles.row, estilos.filaEntre]}>
        <Text style={[styles.h2, estilos.nombre]}>{recurso.nombre}</Text>
        <EstadoPill estado={recurso.estado} />
      </View>
      <View style={estilos.datos}>
        <Dato label="Tipo" valor={recurso.tipo} />
        <Text style={styles.text}>
          <Text style={styles.bold}>Usado en: </Text>
          {reporteId != null ? (
            <Text style={estilos.enlace} onPress={() => onVerReporte(reporteId)}>
              Reporte #{reporteId}
            </Text>
          ) : (
            "-"
          )}
        </Text>
        {recurso.descripcion ? <Text style={styles.small}>{recurso.descripcion}</Text> : null}
      </View>
      <View style={[styles.row, estilos.filaNoWrap]}>
        <Button title="Editar" variant="secondary" style={estilos.mitad} onPress={onEditar} />
        {recurso.estado !== "Inactivo" ? (
          <Button title="Dar de baja" variant="secondary" style={estilos.mitad} disabled={enUso} onPress={onDarDeBaja} />
        ) : null}
      </View>
      {enUso ? <Text style={styles.small}>No se puede dar de baja hasta que termine el reporte</Text> : null}
    </Card>
  );
}
