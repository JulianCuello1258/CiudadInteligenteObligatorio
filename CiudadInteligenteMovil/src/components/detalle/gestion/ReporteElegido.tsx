import React from "react";
import { Text, View } from "react-native";
import { ReporteReadDto } from "../../../types";
import { fecha } from "../../../constants/catalogos";
import { Button, EstadoPill, styles } from "../../ui";
import { Item } from "../Seccion";
import { local } from "./gestion.styles";

export function ReporteElegido({
  reporte: elegido,
  guardando,
  onVincular,
}: {
  reporte: ReporteReadDto;
  guardando: boolean;
  onVincular: () => void;
}) {
  return (
    <Item>
      <View style={styles.row}>
        <Text style={local.numero}>#{elegido.id}</Text>
        <EstadoPill estado={elegido.estado} />
        <Text style={styles.small}>{fecha(elegido.fechaRegistro)}</Text>
      </View>
      <Text style={styles.bold}>
        {elegido.categoria} · {elegido.tipoProblema}
      </Text>
      <Text style={styles.small}>{elegido.direccion}</Text>
      <Button title="Vincular a este reporte" variant="secondary" disabled={guardando} onPress={onVincular} />
    </Item>
  );
}
