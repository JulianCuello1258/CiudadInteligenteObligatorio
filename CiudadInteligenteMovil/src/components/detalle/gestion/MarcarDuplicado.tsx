import React from "react";
import { Text, TextInput, View } from "react-native";
import { colors } from "../../../theme/theme";
import { useMarcarDuplicado } from "../../../hooks/useMarcarDuplicado";
import { Aviso, Button, styles } from "../../ui";
import { confirmar } from "../..";
import { Seccion } from "../Seccion";
import { ReporteElegido } from "./ReporteElegido";
import { GestionProps } from "./tipos";
import { local } from "./gestion.styles";

// ----- Duplicado: se vincula a un reporte principal, no se borra -----
export function MarcarDuplicado({ reporte, onListo }: GestionProps) {
  const { buscadoId, setBuscadoId, elegido, buscando, guardando, error, buscar, vincular: guardarVinculo } = useMarcarDuplicado(
    reporte.id,
    onListo,
  );

  async function vincular() {
    if (!elegido) return;
    if (
      !(await confirmar(
        `¿Marcar el reporte #${reporte.id} como duplicado del #${elegido.id}? Queda vinculado y sigue el avance del principal.`,
        "Sí, vincular",
      ))
    )
      return;
    await guardarVinculo();
  }

  return (
    <Seccion titulo="Marcar como duplicado">
      <Text style={styles.small}>Si otro reporte ya describe este mismo problema, elígelo como principal.</Text>
      <Aviso texto={error} />
      <View style={[styles.row, local.sinWrap]}>
        <TextInput
          accessibilityLabel="Número del reporte principal"
          keyboardType="number-pad"
          value={buscadoId}
          onChangeText={setBuscadoId}
          placeholder="N° del reporte principal"
          placeholderTextColor={colors.placeholder}
          style={[styles.input, local.campo]}
        />
        <Button title={buscando ? "Buscando..." : "Buscar"} variant="outline" disabled={buscando} onPress={buscar} />
      </View>

      {/* Antes de confirmar se muestra el reporte elegido, para no vincular uno equivocado */}
      {elegido ? <ReporteElegido reporte={elegido} guardando={guardando} onVincular={vincular} /> : null}
    </Seccion>
  );
}
