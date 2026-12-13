import React from "react";
import { Text, View } from "react-native";
import { ReporteReadDto } from "../../../types";
import { iniciales } from "../../../constants/catalogos";
import { styles, Tag } from "../../ui";
import { Seccion } from "../Seccion";
import { local } from "./seguimiento.styles";

export function Equipo({ reporte }: { reporte: ReporteReadDto }) {
  return (
    <Seccion titulo="Equipo asignado">
      {reporte.empleados.length === 0 && reporte.recursos.length === 0 ? (
        <Text style={styles.sub}>Aún no se asignó un equipo.</Text>
      ) : (
        <>
          <View style={local.empleados}>
            {reporte.empleados.map((e) => (
              <View key={e.empleadoId} style={styles.row}>
                <View style={local.avatar}>
                  <Text style={local.iniciales}>{iniciales(e.nombre)}</Text>
                </View>
                <Text style={styles.text}>{e.nombre}</Text>
                {e.esLider ? <Tag texto="Líder" tipo="gold" /> : null}
              </View>
            ))}
          </View>
          {reporte.recursos.length > 0 ? (
            <View style={local.recursos}>
              <Text style={styles.bold}>Recursos</Text>
              {reporte.recursos.map((r) => (
                <Text key={r.recursoId} style={styles.text}>
                  • {r.nombre} <Text style={styles.small}>({r.tipo})</Text>
                </Text>
              ))}
            </View>
          ) : null}
        </>
      )}
    </Seccion>
  );
}
