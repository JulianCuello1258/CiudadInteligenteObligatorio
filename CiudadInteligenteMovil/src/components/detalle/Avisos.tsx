// Avisos de la parte de arriba del detalle según la situación del reporte
// (duplicado, reabierto, rechazado, solución confirmada) y el bloque
// "¿Se solucionó el problema?" para que el autor o un administrador confirmen o reabran.
import React, { useState } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ReporteReadDto } from "../../types";
import { reporteApi } from "../../services";
import { esFinal, Rechazado, Solucionado } from "../../constants/catalogos";
import { Aviso, Button, Card, EstadoPill, Field, styles } from "../ui";
import { confirmar } from "../Reutilizables";

// Confirmar la solución no cambia el estado: queda en el historial
export const estaConfirmado = (r: ReporteReadDto) => r.historial.some((h) => h.tipo === "Confirmación");

export function AvisosReporte({ reporte, principal }: { reporte: ReporteReadDto; principal: ReporteReadDto | null }) {
  const router = useRouter();
  return (
    <>
      {reporte.reportePrincipalId ? (
        <Card style={{ backgroundColor: "#eef3f9", borderColor: "#c6d7eb" }}>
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

// El autor o un administrador confirman la solución o reabren el reporte.
// Reabrir pide un motivo y el reporte vuelve a "En proceso", marcado como reabierto.
export function ConfirmarSolucion({
  reporte,
  esAutor,
  esAdministrador,
  onListo,
}: {
  reporte: ReporteReadDto;
  esAutor: boolean;
  esAdministrador: boolean;
  onListo: () => Promise<void>;
}) {
  const [reabriendo, setReabriendo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function responder(solucionado: boolean) {
    setError(null);
    if (!solucionado && !motivo.trim()) {
      setError("Para reabrir el reporte tienes que indicar el motivo.");
      return;
    }
    if (motivo.length > 500) {
      setError("El motivo puede tener hasta 500 caracteres.");
      return;
    }
    setEnviando(true);
    try {
      await reporteApi.confirmarSolucion(reporte.id, { solucionado, motivo: solucionado ? "" : motivo.trim() });
      setReabriendo(false);
      setMotivo("");
      await onListo();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  }

  async function pedirConfirmacion() {
    if (await confirmar("¿Confirmar que el problema fue solucionado?", "Sí, confirmar")) await responder(true);
  }

  return (
    <>
      <Card>
        <Text style={styles.bold}>¿Se logró solucionar el problema?</Text>
        <Text style={styles.small}>
          {esAdministrador && !esAutor
            ? "El equipo determinó este reporte como solucionado. Puedes confirmarlo o reabrirlo."
            : "El equipo determinó tu reporte como solucionado. Confírmanos si es correcto."}
        </Text>
        {!reabriendo ? (
          <View style={[styles.row, { flexWrap: "nowrap" }]}>
            <Button title="Confirmar solución" disabled={enviando} onPress={pedirConfirmacion} style={{ flex: 1 }} />
            <Button title="Reabrir reporte" variant="secondary" disabled={enviando} onPress={() => setReabriendo(true)} style={{ flex: 1 }} />
          </View>
        ) : null}
      </Card>

      {reabriendo ? (
        <Card>
          <Text style={styles.h2}>Reabrir reporte</Text>
          <Field
            label="Motivo (obligatorio)"
            multiline
            value={motivo}
            onChangeText={setMotivo}
            placeholder="Ej: El foco volvió a apagarse a los dos días"
            help='El reporte vuelve a "En proceso" para que sea revisado.'
          />
          <View style={[styles.row, { justifyContent: "flex-end" }]}>
            <Button title="Cancelar" variant="secondary" onPress={() => setReabriendo(false)} />
            <Button title="Reabrir reporte" disabled={enviando} onPress={() => responder(false)} />
          </View>
        </Card>
      ) : null}

      <Aviso texto={error} />
    </>
  );
}
