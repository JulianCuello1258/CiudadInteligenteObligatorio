// Encabezado de la tarea y botones de acción (iniciar trabajo, cargar informe, volver).
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ReporteReadDto } from "../../types";
import { EnProceso, Reportado } from "../../constants/catalogos";
import { Button, Encabezado, styles, Tag } from "../../components/ui";
import { tareaStyles } from "./Tarea.styles";

type Props = {
  id: number;
  reporte: ReporteReadDto | null;
  esLider: boolean;
  estaAsignado: boolean;
  trabajando: boolean;
  onIniciar: () => void;
};

export function TareaEncabezado({ id, reporte, esLider, estaAsignado, trabajando, onIniciar }: Props) {
  const router = useRouter();
  return (
    <>
      <View style={tareaStyles.cabecera}>
        <Encabezado kicker="Tarea" titulo={`Tarea — Reporte #${id}`} />
        {reporte ? (
          <View style={styles.row}>
            <Text style={styles.sub}>
              {reporte.categoria} · {reporte.tipoProblema}
            </Text>
            {esLider ? <Tag texto="Eres el líder" tipo="gold" /> : null}
          </View>
        ) : null}
      </View>

      <View style={tareaStyles.acciones}>
        {estaAsignado && reporte?.estado === Reportado ? (
          <Button title="Iniciar trabajo" disabled={trabajando} onPress={onIniciar} />
        ) : null}
        {estaAsignado && reporte?.estado === EnProceso ? (
          <Button
            title="Cargar informe de jornada"
            onPress={() => router.push({ pathname: "/tarea/[id]/informe", params: { id: String(id) } })}
          />
        ) : null}
        <Button title="Volver a mis tareas" variant="secondary" onPress={() => router.push("/tareas")} />
      </View>
    </>
  );
}
