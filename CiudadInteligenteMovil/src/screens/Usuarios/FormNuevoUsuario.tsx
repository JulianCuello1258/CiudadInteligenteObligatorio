// Formulario de alta de usuario (UsuarioCreateDto).
import { Text, View } from "react-native";
import { UsuarioCreateDto } from "../../types";
import { Button, Field, opciones, Select, styles } from "../../components/ui";
import { ErroresUsuario } from "./validacionesUsuario";
import { editarStyles as s } from "./EditarUsuario.styles";

type Props = {
  nuevo: UsuarioCreateDto;
  errores: ErroresUsuario;
  guardando: boolean;
  setN: (campo: keyof UsuarioCreateDto) => (v: string | null) => void;
  onCancelar: () => void;
  onCrear: () => void;
};

export function FormNuevoUsuario({ nuevo, errores, guardando, setN, onCancelar, onCrear }: Props) {
  return (
    <>
      <Text style={styles.kicker}>Datos personales</Text>
      <Field label="Nombre completo" value={nuevo.nombre} onChangeText={setN("nombre")} error={errores.nombre} />
      <Field
        label="Correo electrónico"
        value={nuevo.email}
        onChangeText={setN("email")}
        keyboardType="email-address"
        autoCapitalize="none"
        error={errores.email}
      />
      <Field
        label="Contraseña inicial"
        value={nuevo.password}
        onChangeText={setN("password")}
        placeholder="Mínimo 8 caracteres"
        secureTextEntry
        autoCapitalize="none"
        error={errores.password}
      />

      <Text style={styles.kicker}>Rol</Text>
      <Select label="Rol" items={opciones(["Empleado", "Administrador"])} value={nuevo.rol} onChange={setN("rol")} error={errores.rol} />
      <Field label="Área" value={nuevo.area} onChangeText={setN("area")} placeholder="Ej: Alumbrado público" error={errores.area} />
      <Field label="Cargo" value={nuevo.cargo} onChangeText={setN("cargo")} placeholder="Ej: Electricista" error={errores.cargo} />

      <View style={[styles.row, s.botones]}>
        <Button title="Cancelar" variant="secondary" style={s.boton} onPress={onCancelar} />
        <Button title={guardando ? "Guardando..." : "Crear usuario"} disabled={guardando} style={s.boton} onPress={onCrear} />
      </View>
    </>
  );
}
