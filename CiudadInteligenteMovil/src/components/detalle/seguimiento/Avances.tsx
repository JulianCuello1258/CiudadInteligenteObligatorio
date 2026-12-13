import React from "react";
import { Text, View } from "react-native";
import { ReporteReadDto } from "../../../types";
import { fechaHora } from "../../../constants/catalogos";
import { styles, Tag } from "../../ui";
import { GaleriaFotos } from "../../Reutilizables";
import { Item, Seccion } from "../Seccion";
import { porFecha } from "./porFecha";
import { local } from "./seguimiento.styles";

// Los informes no se borran: si uno tenía un error, se carga una versión nueva y la anterior queda marcada
export function Avances({ reporte }: { reporte: ReporteReadDto }) {
  return (
    <Seccion titulo="Avances e informes del trabajo" contador={reporte.avances.length}>
      {reporte.avances.length === 0 ? <Text style={styles.sub}>Aún no hay avances registrados.</Text> : null}
      {porFecha(reporte.avances).map((a) => {
        const esInforme = a.tipo === "Informe";
        const esVieja = a.reemplazadoPorId != null;
        return (
          <Item key={a.id} style={{ ...(esInforme ? local.informe : {}), ...(esVieja ? local.vieja : {}) }}>
            <View style={styles.row}>
              <Tag texto={esInforme ? "Informe de jornada" : "Avance"} tipo={esInforme ? "gold" : "info"} />
              {esInforme && (a.version > 1 || esVieja) ? <Tag texto={`Versión ${a.version}`} /> : null}
              {esVieja ? <Tag texto="Versión anterior (reemplazada)" tipo="warn" /> : null}
            </View>
            <Text style={styles.small}>
              {fechaHora(a.fechaRegistro)} · {a.usuario}
            </Text>
            <Text style={styles.text}>
              {esInforme ? <Text style={styles.bold}>Trabajo realizado: </Text> : null}
              {a.descripcion}
            </Text>
            {a.dificultades ? (
              <Text style={styles.small}>
                <Text style={local.negrita}>Dificultades:</Text> {a.dificultades}
              </Text>
            ) : null}
            {a.abordajeDificultades ? (
              <Text style={styles.small}>
                <Text style={local.negrita}>Cómo se resolvieron:</Text> {a.abordajeDificultades}
              </Text>
            ) : null}
            {a.recursosUsados ? (
              <Text style={styles.small}>
                <Text style={local.negrita}>Recursos utilizados:</Text> {a.recursosUsados}
              </Text>
            ) : null}
            {a.fotos.length > 0 ? <GaleriaFotos fotos={a.fotos} reporteId={reporte.id} puedeVerificar={false} mostrarAutor /> : null}
          </Item>
        );
      })}
    </Seccion>
  );
}
