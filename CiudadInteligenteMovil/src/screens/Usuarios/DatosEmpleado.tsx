// Tarjeta con los datos del empleado.
import { Text, View } from "react-native";
import { UsuarioReadDto } from "../../types";
import { fecha } from "../../constants/catalogos";
import { ActivoPill, Card, Dato, styles } from "../../components/ui";
import { Avatar } from "../../components/admin/catalogos/comunes";
import { detalleStyles as s } from "./DetalleUsuario.styles";

export function DatosEmpleado({ usuario }: { usuario: UsuarioReadDto }) {
  return (
    <Card style={s.cardDatos}>
      <View style={[styles.row, s.entre]}>
        <View style={styles.row}>
          <Avatar nombre={usuario.nombre} />
          <Text style={styles.h2}>Datos del empleado</Text>
        </View>
        <ActivoPill activo={usuario.activo} />
      </View>
      <View style={s.datos}>
        <Dato label="Email" valor={usuario.email} />
        <Dato label="Rol" valor={usuario.rol} />
        <Dato label="Área" valor={usuario.area || "-"} />
        <Dato label="Cargo" valor={usuario.cargo || "-"} />
        <Dato label="Registrado" valor={fecha(usuario.fechaRegistro)} />
      </View>
    </Card>
  );
}
