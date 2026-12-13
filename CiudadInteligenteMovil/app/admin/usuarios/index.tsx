// Listado de usuarios con filtro por rol y activar/desactivar (Pages/Admin/Usuarios/ListaUsuarios.razor)
import { useCallback, useRef, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import { usuarioApi } from "../../../src/services";
import { UsuarioReadDto } from "../../../src/types";
import { confirmar, RequiereRol } from "../../../src/components/Reutilizables";
import { Roles } from "../../../src/constants/catalogos";
import {
  ActivoPill,
  Aviso,
  Button,
  Card,
  Cargando,
  Dato,
  Encabezado,
  opciones,
  Select,
  styles,
  Tag,
  Vacio,
} from "../../../src/components/ui";
import { Avatar } from "../../../src/components/admin/catalogos/comunes";

export default function ListaUsuarios() {
  const router = useRouter();
  const [usuarios, setUsuarios] = useState<UsuarioReadDto[]>([]);
  const [rol, setRol] = useState<string | null>(null);
  // Filtro aplicado con "Filtrar" (el que se usa al volver a la pantalla)
  const filtro = useRef<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      setUsuarios(await usuarioApi.getAll(filtro.current));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, []),
  );

  function filtrar() {
    filtro.current = rol;
    void cargar();
  }

  // Los usuarios no se borran: se desactivan (se conserva la historia)
  async function cambiarActivo(u: UsuarioReadDto) {
    const mensaje = u.activo
      ? `¿Desactivar a ${u.nombre}? No podrá iniciar sesión (no se borra, sus registros se conservan). Si lidera un reporte en curso, primero hay que cambiar el líder.`
      : `¿Volver a activar a ${u.nombre}?`;
    if (!(await confirmar(mensaje, "Sí, confirmar"))) return;

    setError(null);
    try {
      await usuarioApi.actualizar(u.id, {
        nombre: u.nombre,
        rol: u.rol,
        area: u.area ?? "",
        cargo: u.cargo ?? "",
        activo: !u.activo,
      });
      await cargar();
    } catch (e: any) {
      setError(e.message);
    }
  }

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
          <View style={{ gap: 14 }}>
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

            <Aviso texto={error} onReintentar={() => void cargar()} />

            {cargando ? (
              <Cargando texto="Cargando usuarios..." />
            ) : usuarios.length === 0 && error == null ? (
              <Vacio titulo="No hay usuarios con ese filtro." />
            ) : null}
          </View>
        }
        renderItem={({ item: u }) => (
          <Card style={u.activo ? undefined : { opacity: 0.65 }}>
            <View style={[styles.row, { flexWrap: "nowrap" }]}>
              <Avatar nombre={u.nombre} chico />
              <Text style={[styles.h2, { flexShrink: 1 }]}>{u.nombre}</Text>
            </View>
            <View style={[styles.row, { gap: 8 }]}>
              <Tag texto={u.rol} />
              <ActivoPill activo={u.activo} />
            </View>
            <View style={{ gap: 2 }}>
              <Text style={styles.small}>{u.email}</Text>
              <Dato label="Área" valor={u.area || "-"} />
              {u.cargo ? <Dato label="Cargo" valor={u.cargo} /> : null}
            </View>
            <View style={styles.row}>
              {u.rol === "Empleado" ? (
                <Button title="Tareas" variant="outline" style={{ flexGrow: 1 }} onPress={() => router.push(`/admin/usuarios/${u.id}`)} />
              ) : null}
              <Button
                title="Editar"
                variant="secondary"
                style={{ flexGrow: 1 }}
                onPress={() => router.push({ pathname: "/admin/usuarios/editar", params: { id: String(u.id) } })}
              />
              <Button
                title={u.activo ? "Desactivar" : "Activar"}
                variant="secondary"
                style={{ flexGrow: 1 }}
                onPress={() => cambiarActivo(u)}
              />
            </View>
          </Card>
        )}
      />
    </RequiereRol>
  );
}
