import React, { useState } from "react";
import { Text, TextInput } from "react-native";
import { reporteApi } from "../../../services";
import { Aviso, Button, styles } from "../../ui";
import { Seccion } from "../Seccion";
import { GestionProps } from "./tipos";
import { local } from "./gestion.styles";

// ----- Responder al ciudadano: lo ve en el detalle de su reporte -----
export function Responder({ reporte, onListo }: GestionProps) {
  const [mensaje, setMensaje] = useState("");
  const [errorCampo, setErrorCampo] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviar() {
    if (!mensaje.trim()) {
      setErrorCampo("Escribe la respuesta");
      return;
    }
    if (mensaje.length < 3 || mensaje.length > 1000) {
      setErrorCampo("La respuesta debe tener entre 3 y 1000 caracteres");
      return;
    }
    setErrorCampo(null);
    setEnviando(true);
    setEnviada(false);
    setError(null);
    try {
      await reporteApi.responder(reporte.id, { mensaje });
      setMensaje("");
      setEnviada(true);
      await onListo();
    } catch (ex: any) {
      setError(ex.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Seccion titulo="Responder al ciudadano">
      <Aviso texto={error} />
      {enviada ? <Aviso tipo="success" texto="Respuesta enviada." /> : null}
      <TextInput
        accessibilityLabel="Respuesta al ciudadano"
        multiline
        value={mensaje}
        onChangeText={setMensaje}
        placeholder="Ej: Recibimos tu reporte, el equipo de alumbrado pasa esta semana."
        placeholderTextColor="#98a2b3"
        style={[styles.input, local.multilinea, !!errorCampo && local.conError]}
      />
      {errorCampo ? <Text style={styles.error}>{errorCampo}</Text> : null}
      <Button title={enviando ? "Enviando..." : "Enviar respuesta"} disabled={enviando} onPress={enviar} />
    </Seccion>
  );
}
