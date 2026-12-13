// Secciones de la ficha de una obra: datos, vincular reporte e historial.
import { Text, View } from "react-native";
import { ObraDto, RegistroAuditoriaReadDto } from "../../types";
import { Aviso, Button, Card, Dato, EstadoPill, Field, styles } from "../../components/ui";
import { fechaDia } from "../../components/admin/catalogos/comunes";
import { fechaHora } from "../../constants/catalogos";
import { estilos } from "./ObraDetalle.styles";

export function DatosObraCard({ obra }: { obra: ObraDto }) {
  return (
    <Card style={estilos.bordeDorado}>
      <View style={[styles.row, estilos.filaEntre]}>
        <Text style={styles.h2}>Datos de la obra</Text>
        <EstadoPill estado={obra.estado} />
      </View>
      <View style={estilos.datos}>
        <Dato label="Ubicación" valor={obra.ubicacion} />
        <Dato label="Responsable" valor={obra.responsable} />
        <Dato label="Inicio" valor={fechaDia(obra.fechaInicio)} />
        <Dato label="Fin estimado" valor={fechaDia(obra.finEstimado)} />
      </View>
    </Card>
  );
}

type VincularProps = {
  reporte: string;
  onCambiar: (texto: string) => void;
  vinculando: boolean;
  error: string | null;
  onVincular: () => void;
};

export function VincularCard({ reporte, onCambiar, vinculando, error, onVincular }: VincularProps) {
  return (
    <Card>
      <Text style={styles.h2}>Vincular un reporte a esta obra</Text>
      <Aviso texto={error} />
      <Field
        label="N° de reporte"
        placeholder="N° de reporte"
        keyboardType="number-pad"
        value={reporte}
        onChangeText={onCambiar}
      />
      <Button title="Vincular" disabled={vinculando} onPress={onVincular} />
      <Text style={styles.small}>
        Úsalo cuando varios reportes se resuelven con la misma obra (por ejemplo, muchos baches en una calle que se va a
        repavimentar).
      </Text>
    </Card>
  );
}

// Los cambios de estado de la obra quedan en el historial (registro de auditoría)
export function HistorialCard({ historial, errorHistorial }: { historial: RegistroAuditoriaReadDto[]; errorHistorial: string | null }) {
  return (
    <>
      <Text style={styles.h2}>Historial de la obra</Text>
      <Card>
        {historial.length === 0 ? <Text style={styles.sub}>{errorHistorial ?? "Sin cambios registrados."}</Text> : null}
        {historial.map((h) => (
          <View key={h.id} style={estilos.historialItem}>
            <Text style={styles.text}>
              <Text style={styles.bold}>{fechaHora(h.fechaRegistro)}</Text> · {h.accion} · {h.usuario}
            </Text>
            {h.valorAnterior || h.valorNuevo ? (
              <Text style={styles.small}>
                {h.valorAnterior} → {h.valorNuevo}
              </Text>
            ) : null}
          </View>
        ))}
      </Card>
    </>
  );
}
