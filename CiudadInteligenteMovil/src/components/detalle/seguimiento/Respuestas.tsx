import React from "react";
import { Text } from "react-native";
import { ReporteReadDto } from "../../../types";
import { fechaHora } from "../../../constants/catalogos";
import { styles } from "../../ui";
import { Item, Seccion } from "../Seccion";
import { porFecha } from "./porFecha";

// Respuestas del administrador: el ciudadano las ve aquí
export function Respuestas({ reporte }: { reporte: ReporteReadDto }) {
  return (
    <Seccion titulo="Respuestas de la administración" contador={reporte.respuestas.length}>
      {reporte.respuestas.length === 0 ? <Text style={styles.sub}>No hay respuestas Aún.</Text> : null}
      {porFecha(reporte.respuestas).map((r) => (
        <Item key={r.id}>
          <Text style={styles.small}>
            {fechaHora(r.fechaRegistro)}
            {r.usuario ? ` · ${r.usuario}` : ""}
          </Text>
          <Text style={styles.text}>{r.mensaje}</Text>
        </Item>
      ))}
    </Seccion>
  );
}
