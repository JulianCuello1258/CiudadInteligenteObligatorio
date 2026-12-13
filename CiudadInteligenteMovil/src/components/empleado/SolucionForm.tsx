// "Marcar como solucionado" (solo el líder, con el reporte En proceso). Parte de DetalleTarea.razor.
// Es obligatoria al menos una foto del resultado y decir si fue el esperado.
// Un reporte solucionado ya no se puede editar: solo se puede reabrir.
import React, { useState } from "react";
import { Text } from "react-native";
import { FotoLocal } from "../../services/api";
import { reporteApi } from "../../services";
import { SolucionDto } from "../../types";
import { Aviso, Button, Card, colors, Field, Select, styles, Tag } from "../ui";
import { AltaFotos, confirmar } from "../Reutilizables";
import { CabeceraCard } from "./TareaPartes";
import { ErroresSolucion, hayErrores, validarSolucion } from "./validacion";

export function SolucionForm({ reporteId, onSolucionado }: { reporteId: number; onSolucionado: () => void }) {
  const [solucion, setSolucion] = useState<SolucionDto>({ resultadoEsperado: null, comentario: "" });
  const [fotos, setFotos] = useState<FotoLocal[]>([]);
  const [errores, setErrores] = useState<ErroresSolucion>({});
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  async function pedirConfirmacion() {
    const e = validarSolucion(solucion);
    setErrores(e);
    if (hayErrores(e)) return;
    setError(null);
    if (fotos.length === 0) {
      setError("Adjunta mínimo una foto del resultado.");
      return;
    }
    if (solucion.resultadoEsperado === false && !solucion.comentario.trim()) {
      setError("Si el resultado no fue el esperado, describe por qué.");
      return;
    }
    if (await confirmar("¿Marcar el reporte como Solucionado? Después ya no será posible editar, solo reabrir.", "Sí, solucionado")) {
      await guardar();
    }
  }

  async function guardar() {
    setGuardando(true);
    try {
      await reporteApi.marcarSolucionado(reporteId, solucion, fotos);
      onSolucionado();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  const valorResultado = solucion.resultadoEsperado == null ? null : solucion.resultadoEsperado ? "si" : "no";

  return (
    <Card style={{ borderTopWidth: 3, borderTopColor: colors.gold }}>
      <CabeceraCard titulo="Marcar como solucionado" derecha={<Tag texto="Líder" tipo="gold" />} />
      <Aviso texto={error} />

      <Select
        label="¿El resultado fue el esperado?"
        items={[
          { value: "si", label: "Sí" },
          { value: "no", label: "No" },
        ]}
        value={valorResultado}
        onChange={(v) => setSolucion({ ...solucion, resultadoEsperado: v == null ? null : v === "si" })}
        error={errores.resultadoEsperado}
      />

      <Field
        label={`Comentario ${solucion.resultadoEsperado === false ? "(describe por qué)" : "(opcional)"}`}
        value={solucion.comentario}
        onChangeText={(t) => setSolucion({ ...solucion, comentario: t })}
        multiline
        error={errores.comentario}
      />

      <Text style={styles.label}>Fotos del resultado (al menos una)</Text>
      <AltaFotos fotos={fotos} onCambio={setFotos} maxFotos={null} />

      <Button title={guardando ? "Guardando..." : "Marcar solucionado"} disabled={guardando} onPress={pedirConfirmacion} />
    </Card>
  );
}
