import React from "react";
import { Text, View } from "react-native";
import { ReporteReadDto } from "../../../types";
import { fechaHora } from "../../../constants/catalogos";
import { Card, EstadoPill, styles, Tag } from "../../ui";
import { CabeceraCard } from "./CabeceraCard";
import { local } from "./partes.styles";

// Historial de movimientos del reporte (más viejo primero)
export function HistorialCard({ reporte }: { reporte: ReporteReadDto }) {
  const historial = [...reporte.historial].sort(
    (a, b) => new Date(a.fechaRegistro).getTime() - new Date(b.fechaRegistro).getTime(),
  );
  return (
    <Card>
      <CabeceraCard titulo="Historial" />
      {historial.length === 0 ? <Text style={styles.sub}>Sin registros Aún.</Text> : null}
      {historial.map((h) => (
        <View key={`${h.fechaRegistro}-${h.tipo}-${h.estadoNuevo}`} style={local.entrada}>
          <View style={styles.row}>
            <Text style={styles.bold}>{fechaHora(h.fechaRegistro)}</Text>
            {h.tipo ? <Tag texto={h.tipo} /> : null}
            {h.usuario ? <Text style={styles.small}>· {h.usuario}</Text> : null}
          </View>
          {h.estadoNuevo && h.estadoNuevo !== h.estadoAnterior ? (
            <View style={styles.row}>
              {h.estadoAnterior ? (
                <>
                  <EstadoPill estado={h.estadoAnterior} />
                  <Text style={styles.text}>→</Text>
                </>
              ) : null}
              <EstadoPill estado={h.estadoNuevo} />
            </View>
          ) : null}
          {h.descripcion ? <Text style={styles.small}>{h.descripcion}</Text> : null}
        </View>
      ))}
    </Card>
  );
}
