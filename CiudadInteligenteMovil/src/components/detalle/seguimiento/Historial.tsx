import React from "react";
import { Text, View } from "react-native";
import { ReporteReadDto } from "../../../types";
import { fechaHora } from "../../../constants/catalogos";
import { EstadoPill, styles, Tag } from "../../ui";
import { Seccion } from "../Seccion";
import { porFecha } from "./porFecha";
import { local } from "./seguimiento.styles";

// Los registros no se editan ni se borran: al reabrir se agrega una entrada nueva
export function Historial({ reporte }: { reporte: ReporteReadDto }) {
  return (
    <Seccion titulo="Historial">
      {reporte.historial.length === 0 ? <Text style={styles.sub}>Sin movimientos Aún.</Text> : null}
      {porFecha(reporte.historial).map((h) => (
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
                  <Text style={styles.small}>→</Text>
                </>
              ) : null}
              <EstadoPill estado={h.estadoNuevo} />
            </View>
          ) : null}
          {h.descripcion ? <Text style={styles.small}>{h.descripcion}</Text> : null}
        </View>
      ))}
    </Seccion>
  );
}
