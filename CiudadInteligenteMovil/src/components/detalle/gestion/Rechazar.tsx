import React, { useState } from "react";
import { Text } from "react-native";
import { reporteApi } from "../../../services";
import { Rechazado } from "../../../constants/catalogos";
import { Aviso, Button, Field, styles } from "../../ui";
import { confirmar } from "../../Reutilizables";
import { Seccion } from "../Seccion";
import { GestionProps } from "./tipos";

// ----- Rechazar: el motivo es obligatorio. Solo lo ven el autor y los administradores. -----
export function Rechazar({ reporte, onListo }: GestionProps) {
  const [motivo, setMotivo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pedirConfirmacion() {
    setError(null);
    if (!motivo.trim()) {
      setError("Para rechazar un reporte hay que indicar el motivo.");
      return;
    }
    if (motivo.length > 1000) {
      setError("El motivo puede tener hasta 1000 caracteres.");
      return;
    }
    if (
      !(await confirmar(
        "¿Rechazar el reporte? Ya no se va a poder editar y solo lo verán su autor y los administradores.",
        "Sí, rechazar",
      ))
    )
      return;

    setGuardando(true);
    try {
      await reporteApi.cambiarEstado(reporte.id, { estado: Rechazado, motivo: motivo.trim() });
      setMotivo("");
      await onListo();
    } catch (ex: any) {
      setError(ex.message);
    } finally {
      setGuardando(false);
    }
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
