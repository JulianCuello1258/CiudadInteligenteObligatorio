import React, { useState } from "react";
import { Text, TextInput } from "react-native";
import { colors } from "../../../theme/theme";
import { useAccionReporte } from "../../../hooks/useAccionReporte";
import { Aviso, Button, styles } from "../../ui";
import { Seccion } from "../Seccion";
import { GestionProps } from "./tipos";
import { local } from "./gestion.styles";
import { MaxTextoCorto } from "../../../constants/largos";

// ----- Responder al ciudadano: lo ve en el detalle de su reporte -----
export function Responder({ reporte, onListo }: GestionProps) {
  const [mensaje, setMensaje] = useState("");
  const [errorCampo, setErrorCampo] = useState<string | null>(null);
  const [enviada, setEnviada] = useState(false);
  const { guardando: enviando, error, setError, responder } = useAccionReporte(reporte.id, onListo);

  async function enviar() {
    if (!mensaje.trim()) {
      setErrorCampo("Escribe la respuesta");
      return;
    }
    if (mensaje.length < 3 || mensaje.length > MaxTextoCorto) {
      setErrorCampo(`La respuesta debe tener entre 3 y ${MaxTextoCorto} caracteres`);
      return;
    }
    setErrorCampo(null);
    setEnviada(false);
    setError(null);
    await responder(mensaje, () => {
      setMensaje("");
      setEnviada(true);
    });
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
        placeholderTextColor={colors.placeholder}
        style={[styles.input, local.multilinea, !!errorCampo && local.conError]}
      />
      {errorCampo ? <Text style={styles.error}>{errorCampo}</Text> : null}
      <Button title={enviando ? "Enviando..." : "Enviar respuesta"} disabled={enviando} onPress={enviar} />
    </Seccion>
  );
}
