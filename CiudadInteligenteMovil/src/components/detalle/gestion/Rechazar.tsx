import React, { useState } from "react";
import { Text } from "react-native";
import { useAccionReporte } from "../../../hooks/useAccionReporte";
import { Aviso, Button, Field, styles } from "../../ui";
import { confirmar } from "../..";
import { Seccion } from "../Seccion";
import { GestionProps } from "./tipos";
import { MaxTextoCorto } from "../../../constants/largos";

// ----- Rechazar: el motivo es obligatorio. Solo lo ven el autor y los administradores. -----
export function Rechazar({ reporte, onListo }: GestionProps) {
  const [motivo, setMotivo] = useState("");
  const { guardando, error, setError, rechazar } = useAccionReporte(reporte.id, onListo);

  async function pedirConfirmacion() {
    setError(null);
    if (!motivo.trim()) {
      setError("Para rechazar un reporte hay que indicar el motivo.");
      return;
    }
    if (motivo.length > MaxTextoCorto) {
      setError(`El motivo puede tener hasta ${MaxTextoCorto} caracteres.`);
      return;
    }
    if (
      !(await confirmar(
        "¿Rechazar el reporte? Ya no se va a poder editar y solo lo verán su autor y los administradores.",
        "Sí, rechazar",
      ))
    )
      return;

    await rechazar(motivo.trim(), () => setMotivo(""));
  }

  return (
    <Seccion titulo="Rechazar reporte">
      <Text style={styles.small}>Úsalo si el reporte no le corresponde a la municipalidad, no es un problema real o es falso.</Text>
      <Aviso texto={error} />
      <Field
        label="Motivo del rechazo (obligatorio)"
        multiline
        value={motivo}
        onChangeText={setMotivo}
        placeholder="El ciudadano va a ver este motivo"
      />
      <Button title={guardando ? "Guardando..." : "Rechazar"} variant="secondary" disabled={guardando} onPress={pedirConfirmacion} />
    </Seccion>
  );
}
