import React, { useState } from "react";
import { Text, View } from "react-native";
import { ReporteReadDto } from "../../../types";
import { reporteApi } from "../../../services";
import { Aviso, Button, Card, Field, styles } from "../../ui";
import { confirmar } from "../../Reutilizables";
import { local } from "./avisos.styles";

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
          <View style={[styles.row, local.sinWrap]}>
            <Button title="Confirmar solución" disabled={enviando} onPress={pedirConfirmacion} style={local.boton} />
            <Button title="Reabrir reporte" variant="secondary" disabled={enviando} onPress={() => setReabriendo(true)} style={local.boton} />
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
          <View style={[styles.row, local.alFinal]}>
            <Button title="Cancelar" variant="secondary" onPress={() => setReabriendo(false)} />
            <Button title="Reabrir reporte" disabled={enviando} onPress={() => responder(false)} />
          </View>
        </Card>
      ) : null}

      <Aviso texto={error} />
    </>
  );
}
