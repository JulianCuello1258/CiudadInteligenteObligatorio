// Tarjeta de un usuario en la lista.
import { Text, View } from "react-native";
import { UsuarioReadDto } from "../../types";
import { ActivoPill, Button, Card, Dato, styles, Tag } from "../../components/ui";
import { Avatar } from "../../components/admin/catalogos/comunes";
import { usuariosStyles as s } from "./Usuarios.styles";

type Props = {
  usuario: UsuarioReadDto;
  onTareas: () => void;
  onEditar: () => void;
  onCambiarActivo: () => void;
};

export function UsuarioItem({ usuario: u, onTareas, onEditar, onCambiarActivo }: Props) {
  return (
    <Card style={u.activo ? undefined : s.inactivo}>
      <View style={[styles.row, s.filaNombre]}>
        <Avatar nombre={u.nombre} chico />
        <Text style={[styles.h2, s.nombre]}>{u.nombre}</Text>
      </View>
      <View style={[styles.row, s.tags]}>
        <Tag texto={u.rol} />
        <ActivoPill activo={u.activo} />
      </View>
      <View style={s.datos}>
        <Text style={styles.small}>{u.email}</Text>
        <Dato label="Área" valor={u.area || "-"} />
        {u.cargo ? <Dato label="Cargo" valor={u.cargo} /> : null}
      </View>
      <View style={styles.row}>
        {u.rol === "Empleado" ? <Button title="Tareas" variant="outline" style={s.boton} onPress={onTareas} /> : null}
        <Button title="Editar" variant="secondary" style={s.boton} onPress={onEditar} />
        <Button title={u.activo ? "Desactivar" : "Activar"} variant="secondary" style={s.boton} onPress={onCambiarActivo} />
      </View>
    </Card>
  );
}
