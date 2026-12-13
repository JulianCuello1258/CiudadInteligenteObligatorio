import React from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ReporteReadDto } from "../../../types";
import { esFinal, Rechazado, Solucionado } from "../../../constants/catalogos";
import { Aviso, Button, Card, EstadoPill, styles } from "../../ui";
import { local } from "./avisos.styles";

// Confirmar la solución no cambia el estado: queda en el historial
export const estaConfirmado = (r: ReporteReadDto) => r.historial.some((h) => h.tipo === "Confirmación");

export function AvisosReporte({ reporte, principal }: { reporte: ReporteReadDto; principal: ReporteReadDto | null }) {
  const router = useRouter();
  return (
    <>
      {reporte.reportePrincipalId ? (
        <Card style={local.duplicado}>
          <Text style={styles.bold}>Este reporte es un duplicado del reporte {reporte.reportePrincipalId}.</Text>
          <Text style={styles.small}>Describe el mismo problema y se atiende junto con el reporte principal.</Text>
          {principal ? (
            <View style={styles.row}>
              <Text style={styles.small}>Estado del reporte principal:</Text>
              <EstadoPill estado={principal.estado} />
            </View>
          ) : null}
          <Button
            title="Ver el avance del reporte principal"
            variant="outline"
            onPress={() => router.push(`/reporte/${reporte.reportePrincipalId}`)}
          />
        </Card>
      ) : null}
      {reporte.reabierto && !esFinal(reporte.estado) ? (
        <Aviso tipo="warn" texto="Este reporte fue reabierto. El motivo está ubicado en el historial." />
      ) : null}
      {reporte.estado === Rechazado && !!reporte.motivoRechazo ? (
        <Aviso tipo="danger" texto={`Reporte rechazado. Motivo: ${reporte.motivoRechazo}`} />
      ) : null}
      {reporte.estado === Solucionado && estaConfirmado(reporte) ? (
        <Aviso tipo="success" texto="Se confirmó que el problema fue solucionado." />
      ) : null}
    </>
  );
}
