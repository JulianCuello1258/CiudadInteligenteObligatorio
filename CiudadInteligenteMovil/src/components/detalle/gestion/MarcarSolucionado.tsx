import React, { useState } from "react";
import { Text } from "react-native";
import { useAccionReporte } from "../../../hooks/useAccionReporte";
import { FotoLocal } from "../../../services/api";
import { Aviso, Button, Field, Select, styles, Tag } from "../../ui";
import { AltaFotos, confirmar } from "../..";
import { Seccion } from "../Seccion";
import { GestionProps } from "./tipos";
import { MaxTextoCorto } from "../../../constants/largos";

// ----- Marcar solucionado (administrador) -----
export function MarcarSolucionado({ reporte, onListo }: GestionProps) {
  const [resultado, setResultado] = useState<"si" | "no" | null>(null);
  const [comentario, setComentario] = useState("");
  const [fotos, setFotos] = useState<FotoLocal[]>([]);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const { guardando, error, setError, marcarSolucionado } = useAccionReporte(reporte.id, onListo);

  const resultadoEsperado = resultado === null ? null : resultado === "si";

  async function pedirConfirmacion() {
    const e: Record<string, string> = {};
    if (resultadoEsperado === null) e.resultado = "Indica si el resultado fue el esperado";
    if (comentario.length > MaxTextoCorto) e.comentario = `Máximo ${MaxTextoCorto} caracteres`;
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    setError(null);
    if (fotos.length === 0) {
      setError("Adjunta al menos una foto del resultado.");
      return;
    }
    if (resultadoEsperado === false && !comentario.trim()) {
      setError("Si el resultado no fue el esperado, cuenta qué faltó en el comentario.");
      return;
    }
    if (
      !(await confirmar(
        "¿Marcar el reporte como Solucionado? Después ya no se puede editar, solo reabrir.",
        "Sí, solucionado",
      ))
    )
      return;

    await marcarSolucionado({ resultadoEsperado, comentario }, fotos, () => {
      setResultado(null);
      setComentario("");
      setFotos([]);
    });
  }

  return (
    <Seccion titulo="Marcar como solucionado" acento extra={<Tag texto="Administrador" tipo="gold" />}>
      <Aviso texto={error} />
      <Select
        label="¿El resultado fue el esperado?"
        items={[
          { value: "si", label: "Sí" },
          { value: "no", label: "No" },
        ]}
        value={resultado}
        onChange={(v) => setResultado(v as "si" | "no" | null)}
        error={errores.resultado}
      />
      <Field
        label={`Comentario ${resultadoEsperado === false ? "(cuenta qué faltó)" : "(opcional)"}`}
        multiline
        value={comentario}
        onChangeText={setComentario}
        error={errores.comentario}
      />
      <Text style={styles.label}>Fotos del resultado (al menos una)</Text>
      <AltaFotos fotos={fotos} onCambio={setFotos} maxFotos={null} />
      <Button title={guardando ? "Guardando..." : "Marcar solucionado"} disabled={guardando} onPress={pedirConfirmacion} />
    </Seccion>
  );
}
