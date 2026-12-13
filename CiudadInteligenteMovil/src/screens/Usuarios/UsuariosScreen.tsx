// Listado de usuarios con filtro por rol y activar/desactivar (Pages/Admin/Usuarios/ListaUsuarios.razor)
import { FlatList, View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { useUsuarios } from "../../hooks/useUsuarios";
import { RequiereRol } from "../../components/Reutilizables";
import { Roles } from "../../constants/catalogos";
import { Aviso, Button, Card, Cargando, Encabezado, opciones, Select, styles, Vacio } from "../../components/ui";
import { UsuarioItem } from "./UsuarioItem";
import { usuariosStyles as s } from "./Usuarios.styles";

export default function UsuariosScreen() {
  const router = useRouter();
  const { usuarios, rol, setRol, cargando, error, recargar, filtrar, cambiarActivo } = useUsuarios();

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: "Usuarios" }} />
      <FlatList
        style={styles.screen}
        contentContainerStyle={styles.content}
        // FlatList para listas que pueden crecer (React Native Essentials: renderiza solo lo visible)
        data={cargando ? [] : usuarios}
        keyExtractor={(x) => String(x.id)}
        ListHeaderComponent={
          <View style={s.encabezado}>
            <Encabezado
              kicker="Administración"
              titulo="Usuarios"
              descripcion="Todas las personas que usan el sistema. Nadie se borra: se desactiva."
            />
            <Button title="Nuevo Usuario" onPress={() => router.push("/admin/usuarios/editar")} />

            <Card>
              <Select label="Rol" vacio="Todos los roles" items={opciones(Roles)} value={rol} onChange={setRol} />
              <Button title="Filtrar" onPress={filtrar} />
            </Card>

            <Aviso texto={error} onReintentar={() => void recargar()} />

            {cargando ? (
              <Cargando texto="Cargando usuarios..." />
            ) : usuarios.length === 0 && error == null ? (
              <Vacio titulo="No hay usuarios con ese filtro." />
            ) : null}
          </View>
        }
        renderItem={({ item: u }) => (
          <UsuarioItem
            usuario={u}
            onTareas={() => router.push(`/admin/usuarios/${u.id}`)}
            onEditar={() => router.push({ pathname: "/admin/usuarios/editar", params: { id: String(u.id) } })}
            onCambiarActivo={() => void cambiarActivo(u)}
          />
        )}
      />
    </RequiereRol>
  );
}
