// Tarjeta de un registro de auditoría: entidad, usuario, fecha y valores anterior y nuevo.
import { Text, View } from "react-native";
import { RegistroAuditoriaReadDto } from "../../types";
import { fechaHora } from "../../constants/catalogos";
import { Card, Dato, styles, Tag } from "../../components/ui";
import { estilos } from "./Auditoria.styles";

export function AuditoriaItem({ registro: r }: { registro: RegistroAuditoriaReadDto }) {
  return (
    <Card>
      <View style={[styles.row, estilos.cabecera]}>
        <View style={[styles.row, estilos.izquierda]}>
          <Tag texto={r.cosa} />
          <Text style={styles.small}>N° {r.cosaId}</Text>
        </View>
        <Text style={styles.small}>{fechaHora(r.fechaRegistro)}</Text>
      </View>
      <Text style={styles.h2}>{r.accion}</Text>
      <View style={estilos.datos}>
        <Dato label="Usuario" valor={r.usuario} />
        <Text style={[styles.small, estilos.anterior]}>
          <Text style={estilos.etiqueta}>Valor anterior: </Text>
          {r.valorAnterior || "-"}
        </Text>
        <Text style={[styles.small, estilos.nuevo]}>
          <Text style={estilos.etiqueta}>Valor nuevo: </Text>
          {r.valorNuevo || "-"}
        </Text>
      </View>
    </Card>
  );
}
