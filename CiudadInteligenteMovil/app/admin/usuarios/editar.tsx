// Alta y edición de un usuario (Pages/Admin/Usuarios/EditarUsuario.razor).
// Crear usa UsuarioCreateDto (con email y contraseña). Editar usa UsuarioUpdateDto (sin email ni contraseña).
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { usuarioApi } from "../../../src/services";
import { UsuarioCreateDto, UsuarioUpdateDto } from "../../../src/types";
import { RequiereRol } from "../../../src/components/Reutilizables";
import { Roles } from "../../../src/constants/catalogos";
import { Aviso, Button, Card, Cargando, Check, colors, Encabezado, Field, opciones, Select, styles } from "../../../src/components/ui";

type Errores = Partial<Record<"nombre" | "email" | "password" | "rol" | "area" | "cargo", string>>;

const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export default function EditarUsuario() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const usuarioId = id ? Number(id) : 0;
  const esNuevo = usuarioId === 0;

  const [nuevo, setNuevo] = useState<UsuarioCreateDto>({ nombre: "", email: "", password: "", rol: "Empleado", area: "", cargo: "" });
  const [edicion, setEdicion] = useState<UsuarioUpdateDto>({ nombre: "", rol: "", area: "", cargo: "", activo: true });
  const [email, setEmail] = useState("");
  const [errores, setErrores] = useState<Errores>({});
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setN = (campo: keyof UsuarioCreateDto) => (v: string | null) => setNuevo((u) => ({ ...u, [campo]: v ?? "" }));
  const setE = (campo: "nombre" | "rol" | "area" | "cargo") => (v: string | null) => setEdicion((u) => ({ ...u, [campo]: v ?? "" }));

  useEffect(() => {
    (async () => {
      setCargando(true);
      try {
        if (!esNuevo) {
          const usuario = await usuarioApi.getById(usuarioId);
          setEmail(usuario.email);
          setEdicion({
            nombre: usuario.nombre,
            rol: usuario.rol,
            area: usuario.area ?? "",
            cargo: usuario.cargo ?? "",
            activo: usuario.activo,
          });
        }
      } catch (e: any) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    })();
  }, [usuarioId, esNuevo]);

  // Reglas comunes de UsuarioCreateDto y UsuarioUpdateDto
  function validarComunes(d: { nombre: string; area: string; cargo: string }, v: Errores) {
    if (!d.nombre.trim()) v.nombre = "El nombre es obligatorio";
    else if (d.nombre.length > 100) v.nombre = "Máximo 100 caracteres";
    if (d.area.length > 100) v.area = "Máximo 100 caracteres";
    if (d.cargo.length > 100) v.cargo = "Máximo 100 caracteres";
  }

  async function crear() {
    const v: Errores = {};
    validarComunes(nuevo, v);
    if (!nuevo.email.trim()) v.email = "El correo es obligatorio";
    else if (!emailValido(nuevo.email)) v.email = "El correo no es válido";
    if (!nuevo.password) v.password = "La contraseña es obligatoria";
    else if (nuevo.password.length < 8) v.password = "La contraseña debe tener al menos 8 caracteres";
    if (!nuevo.rol) v.rol = "El rol es obligatorio";
    else if (nuevo.rol !== "Empleado" && nuevo.rol !== "Administrador") v.rol = "Solo se crean empleados o administradores";
    setErrores(v);
    if (Object.keys(v).length) return;

    setGuardando(true);
    setError(null);
    try {
      await usuarioApi.crear({ ...nuevo, email: nuevo.email.trim() });
      router.dismissTo("/admin/usuarios");
    } catch (e: any) {
      setError(e.message); // ej: 409 "Ese correo ya está registrado."
    } finally {
      setGuardando(false);
    }
  }

  async function actualizar() {
    const v: Errores = {};
    validarComunes(edicion, v);
    if (!edicion.rol) v.rol = "El rol es obligatorio";
    else if (!Roles.includes(edicion.rol)) v.rol = "Rol no válido";
    setErrores(v);
    if (Object.keys(v).length) return;

    setGuardando(true);
    setError(null);
    try {
      await usuarioApi.actualizar(usuarioId, edicion);
      router.dismissTo("/admin/usuarios");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  const volver = () => router.dismissTo("/admin/usuarios");

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: esNuevo ? "Nuevo Usuario" : "Editar Usuario" }} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Encabezado
            kicker="Usuarios"
            titulo={esNuevo ? "Nuevo Usuario" : `Editar Usuario N° ${usuarioId}`}
            descripcion={
              esNuevo
                ? "Crea empleados y administradores. Los ciudadanos se registran solos."
                : "El correo y la contraseña no se cambian aquí. Los cambios de rol, área o cargo quedan registrados."
            }
          />
          <Button title="Volver al listado" variant="secondary" onPress={volver} />

          {cargando ? (
            <Cargando />
          ) : (
            <>
              <Aviso texto={error} />
              <Card style={{ borderTopWidth: 4, borderTopColor: colors.gold }}>
                <Text style={styles.h2}>Datos del usuario</Text>
                {esNuevo ? (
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

                    <View style={[styles.row, { flexWrap: "nowrap" }]}>
                      <Button title="Cancelar" variant="secondary" style={{ flex: 1 }} onPress={volver} />
                      <Button title={guardando ? "Guardando..." : "Crear usuario"} disabled={guardando} style={{ flex: 1 }} onPress={crear} />
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.text}>
                      Correo: <Text style={styles.bold}>{email}</Text>
                    </Text>
                    <Field label="Nombre completo" value={edicion.nombre} onChangeText={setE("nombre")} error={errores.nombre} />
                    <Select label="Rol" items={opciones(Roles)} value={edicion.rol} onChange={setE("rol")} error={errores.rol} />
                    <Field label="Área" value={edicion.area} onChangeText={setE("area")} error={errores.area} />
                    <Field label="Cargo" value={edicion.cargo} onChangeText={setE("cargo")} error={errores.cargo} />
                    <Check
                      label="Usuario activo (puede iniciar sesión)"
                      value={edicion.activo}
                      onChange={(activo) => setEdicion((u) => ({ ...u, activo }))}
                    />
                    <Text style={styles.small}>
                      Al desactivarlo no puede iniciar sesión, pero sus registros se conservan. No se puede desactivar a un empleado que lidera
                      un reporte en curso: primero cambia el líder.
                    </Text>

                    <View style={[styles.row, { flexWrap: "nowrap" }]}>
                      <Button title="Cancelar" variant="secondary" style={{ flex: 1 }} onPress={volver} />
                      <Button
                        title={guardando ? "Guardando..." : "Guardar cambios"}
                        disabled={guardando}
                        style={{ flex: 1 }}
                        onPress={actualizar}
                      />
                    </View>
                  </>
                )}
              </Card>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </RequiereRol>
  );
}
