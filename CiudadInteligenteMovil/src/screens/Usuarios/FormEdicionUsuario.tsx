// Formulario de edición de usuario (UsuarioUpdateDto: sin correo ni contraseña).
import { Text, View } from "react-native";
import { Roles } from "../../constants/catalogos";
import { UsuarioUpdateDto } from "../../types";
import { Button, Check, Field, opciones, Select, styles } from "../../components/ui";
import { ErroresUsuario } from "./validacionesUsuario";
import { editarStyles as s } from "./EditarUsuario.styles";

type Props = {
  email: string;
  edicion: UsuarioUpdateDto;
  errores: ErroresUsuario;
  guardando: boolean;
  setE: (campo: "nombre" | "rol" | "area" | "cargo") => (v: string | null) => void;
  setActivo: (activo: boolean) => void;
  onCancelar: () => void;
  onGuardar: () => void;
};

export function FormEdicionUsuario({ email, edicion, errores, guardando, setE, setActivo, onCancelar, onGuardar }: Props) {
  return (
    <>
      <Text style={styles.text}>
        Correo: <Text style={styles.bold}>{email}</Text>
      </Text>
      <Field label="Nombre completo" value={edicion.nombre} onChangeText={setE("nombre")} error={errores.nombre} />
      <Select label="Rol" items={opciones(Roles)} value={edicion.rol} onChange={setE("rol")} error={errores.rol} />
      <Field label="Área" value={edicion.area} onChangeText={setE("area")} error={errores.area} />
      <Field label="Cargo" value={edicion.cargo} onChangeText={setE("cargo")} error={errores.cargo} />
      <Check label="Usuario activo (puede iniciar sesión)" value={edicion.activo} onChange={setActivo} />
      <Text style={styles.small}>
        Al desactivarlo no puede iniciar sesión, pero sus registros se conservan. No se puede desactivar a un empleado que lidera un reporte
        en curso: primero cambia el líder.
      </Text>

      <View style={[styles.row, s.botones]}>
        <Button title="Cancelar" variant="secondary" style={s.boton} onPress={onCancelar} />
        <Button title={guardando ? "Guardando..." : "Guardar cambios"} disabled={guardando} style={s.boton} onPress={onGuardar} />
      </View>
    </>
  );
}
