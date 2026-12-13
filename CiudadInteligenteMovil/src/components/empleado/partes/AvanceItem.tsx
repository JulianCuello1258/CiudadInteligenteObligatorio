import React from "react";
import { Pressable, Text, View } from "react-native";
import { AvanceReadDto } from "../../../types";
import { fechaHora } from "../../../constants/catalogos";
import { styles, Tag } from "../../ui";
import { GaleriaFotos } from "../..";
import { local } from "./partes.styles";
import { hitSlop } from "../../../theme/theme";

// Un avance o informe de jornada. Los informes no se borran: las versiones viejas se muestran atenuadas.
export function AvanceItem({
  item,
  reporteId,
  puedeCorregir,
  onCorregir,
}: {
  item: AvanceReadDto;
  reporteId: number;
  puedeCorregir: boolean;
  onCorregir: () => void;
}) {
  const esInforme = item.tipo === "Informe";
  const esVieja = item.reemplazadoPorId != null;
  return (
    <View style={[local.avance, esInforme && local.informe, esVieja && local.vieja]}>
      <View style={styles.row}>
        <Tag texto={esInforme ? "Informe de jornada" : "Avance"} tipo={esInforme ? "gold" : "info"} />
        {esInforme && (item.version > 1 || esVieja) ? <Tag texto={`Versión ${item.version}`} /> : null}
        {esVieja ? <Tag texto="Versión anterior (reemplazada)" tipo="warn" /> : null}
        <Text style={styles.small}>
          {fechaHora(item.fechaRegistro)} · {item.usuario}
        </Text>
      </View>
      {puedeCorregir ? (
        <Pressable hitSlop={hitSlop} onPress={onCorregir} accessibilityRole="link">
          <Text style={local.corregir}>Corregir informe</Text>
        </Pressable>
      ) : null}
      <Text style={styles.text}>
        <Text style={styles.bold}>{esInforme ? "Trabajo realizado: " : ""}</Text>
        {item.descripcion}
      </Text>
      {item.dificultades ? (
        <Text style={styles.small}>
          <Text style={local.negrita}>Dificultades:</Text> {item.dificultades}
        </Text>
      ) : null}
      {item.abordajeDificultades ? (
        <Text style={styles.small}>
          <Text style={local.negrita}>Cómo se resolvieron:</Text> {item.abordajeDificultades}
        </Text>
      ) : null}
      {item.recursosUsados ? (
        <Text style={styles.small}>
          <Text style={local.negrita}>Recursos utilizados:</Text> {item.recursosUsados}
        </Text>
      ) : null}
      {item.fotos.length > 0 ? (
        <View style={local.galeria}>
          <GaleriaFotos fotos={item.fotos} reporteId={reporteId} puedeVerificar={false} mostrarAutor />
        </View>
      ) : null}
    </View>
  );
}
