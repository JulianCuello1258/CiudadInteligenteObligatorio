// Tarjeta para elegir los empleados y el líder de un reporte.
import { Pressable, Text, View } from "react-native";
import { UsuarioReadDto } from "../../types";
import { Card, Check, styles } from "../../components/ui";
import { Avatar, Radio } from "../../components/admin/gestion/comunes";
import { asignarStyles as s, colorOpcion } from "./Asignar.styles";

type Props = {
  empleados: UsuarioReadDto[];
  seleccion: number[];
  liderId: number | null;
  onCambiar: (id: number, marcado: boolean) => void;
  onLider: (id: number) => void;
};

export function EmpleadosAsignar({ empleados, seleccion, liderId, onCambiar, onLider }: Props) {
  return (
    <Card>
      <View style={[styles.row, s.entre]}>
        <Text style={styles.h2}>Empleados</Text>
        <Text style={styles.small}>{seleccion.length} seleccionados</Text>
      </View>
      {empleados.length === 0 ? (
        <Text style={styles.sub}>No hay empleados activos.</Text>
      ) : (
        <>
          {empleados.map((empleado) => {
            const elegido = seleccion.includes(empleado.id);
            return (
              <View key={empleado.id} style={[s.opcion, colorOpcion(elegido)]}>
                <Pressable onPress={() => onCambiar(empleado.id, !elegido)} style={[styles.row, s.fila]}>
                  <Avatar nombre={empleado.nombre} />
                  <View style={s.flex}>
                    <Check label={empleado.nombre} value={elegido} onChange={(v) => onCambiar(empleado.id, v)} />
                    {empleado.cargo ? <Text style={[styles.small, s.cargo]}>{empleado.cargo}</Text> : null}
                  </View>
                </Pressable>
                {elegido ? <Radio label="Líder" value={liderId === empleado.id} onPress={() => onLider(empleado.id)} /> : null}
              </View>
            );
          })}
          <Text style={styles.small}>
            Todo reporte asignado tiene exactamente un líder: dirige la reparación y es quien lo marca como solucionado.
          </Text>
        </>
      )}
    </Card>
  );
}
