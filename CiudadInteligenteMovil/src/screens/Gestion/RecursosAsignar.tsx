// Tarjeta para elegir los recursos disponibles de un reporte.
import { Text, View } from "react-native";
import { RecursoDto } from "../../types";
import { Card, Check, styles } from "../../components/ui";
import { asignarStyles as s, colorOpcion } from "./Asignar.styles";

type Props = {
  recursos: RecursoDto[];
  seleccion: number[];
  onCambiar: (id: number, marcado: boolean) => void;
};

export function RecursosAsignar({ recursos, seleccion, onCambiar }: Props) {
  return (
    <Card>
      <View style={[styles.row, s.entre]}>
        <Text style={styles.h2}>Recursos disponibles</Text>
        <Text style={styles.small}>{seleccion.length} seleccionados</Text>
      </View>
      {recursos.length === 0 ? (
        <Text style={styles.sub}>No hay recursos disponibles.</Text>
      ) : (
        recursos.map((recurso) => {
          const elegido = seleccion.includes(recurso.id);
          return (
            <View key={recurso.id} style={[styles.row, s.opcionRecurso, colorOpcion(elegido)]}>
              <View style={s.flex}>
                <Check label={recurso.nombre} value={elegido} onChange={(v) => onCambiar(recurso.id, v)} />
              </View>
              <Text style={styles.small}>{recurso.tipo}</Text>
            </View>
          );
        })
      )}
    </Card>
  );
}
