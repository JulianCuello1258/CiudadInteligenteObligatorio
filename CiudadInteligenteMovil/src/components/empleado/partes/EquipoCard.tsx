import React from "react";
import { Text, View } from "react-native";
import { ReporteReadDto } from "../../../types";
import { iniciales } from "../../../constants/catalogos";
import { Card, styles, Tag } from "../../ui";
import { CabeceraCard } from "./CabeceraCard";
import { local } from "./partes.styles";

// Equipo asignado (con el líder marcado) y recursos asignados
export function EquipoCard({ reporte }: { reporte: ReporteReadDto }) {
  return (
    <Card>
      <CabeceraCard titulo="Equipo" />
      {reporte.empleados.length === 0 ? <Text style={styles.sub}>Sin datos del equipo.</Text> : null}
      {reporte.empleados.map((e) => (
        <View key={e.empleadoId} style={styles.row}>
          <View style={local.avatar}>
            <Text style={local.iniciales}>{iniciales(e.nombre)}</Text>
          </View>
          <Text style={styles.text}>{e.nombre}</Text>
          {e.esLider ? <Tag texto="Líder" tipo="gold" /> : null}
        </View>
      ))}
      {reporte.recursos.length > 0 ? (
        <View style={local.recursos}>
          <Text style={styles.label}>Recursos asignados</Text>
          {reporte.recursos.map((r) => (
            <Text key={r.recursoId} style={styles.text}>
              • {r.nombre} <Text style={styles.small}>({r.tipo})</Text>
            </Text>
          ))}
        </View>
      ) : null}
    </Card>
  );
}
