// Iniciar sesión (Pages/Cuenta/Login.razor)
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text } from "react-native";
import { Link, Redirect, useRouter } from "expo-router";
import { authApi } from "../src/services";
import { ApiError } from "../src/services/api";
import { inicioDelRol, useSesion } from "../src/context/SesionContext";
import { Aviso, Button, Card, Field, styles } from "../src/components/ui";

const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export default function Login() {
  const router = useRouter();
  const { iniciar, estaLogueado, sesion } = useSesion();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  if (estaLogueado && sesion) return <Redirect href={inicioDelRol(sesion.rol)} />;

  async function entrar() {
    const v: typeof errores = {};
    if (!email.trim()) v.email = "El correo es obligatorio";
    else if (!emailValido(email)) v.email = "Correo no válido";
    if (!password) v.password = "La contraseña es obligatoria";
    setErrores(v);
    if (Object.keys(v).length) return;

    setCargando(true);
    setError(null);
    try {
      const respuesta = await authApi.login(email.trim(), password);
      if (!respuesta) {
        // No se dice cuál de los dos datos está mal
        setError("Correo o contraseña incorrectos.");
        return;
      }
      // Administrador: la API manda un código de un solo uso al correo y hay que ingresarlo
      if (respuesta.requiereCodigo) {
        router.push({ pathname: "/verificar-codigo", params: { email: email.trim() } });
        return;
      }
      await iniciar(respuesta);
      // Cada rol arranca en su pantalla principal
      router.replace(inicioDelRol(respuesta.rol));
    } catch (e) {
      // 403 = usuario inactivo
      setError(
        e instanceof ApiError && e.codigo === 403 && e.message.startsWith("No tienes permiso")
          ? "Tu usuario está inactivo. Comunícate con la administración."
          : e instanceof ApiError
            ? e.message
            : "No se pudo iniciar sesión. Intenta de nuevo.",
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.content, { justifyContent: "center", flexGrow: 1 }]} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={styles.kicker}>Acceso al Sistema</Text>
          <Text style={styles.title}>Iniciar Sesión</Text>
          <Text style={styles.sub}>Entra con tu correo y tu contraseña.</Text>
          <Aviso texto={error} />
          <Field label="Correo electrónico" value={email} onChangeText={setEmail} placeholder="Ingresa tu correo electrónico" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={errores.email} />
          <Field label="Contraseña" value={password} onChangeText={setPassword} placeholder="Ingresa tu contraseña" secureTextEntry error={errores.password} />
          <Button title={cargando ? "Entrando..." : "Entrar"} disabled={cargando} onPress={entrar} />
          <Text style={[styles.small, { textAlign: "center" }]}>
            ¿No tienes cuenta?{" "}
            <Link href="/registro" style={{ color: "#005ea5", fontWeight: "700" }}>
              Regístrate aquí
            </Link>
          </Text>
          <Text style={[styles.small, { textAlign: "center" }]}>
            <Link href="/cuenta-api" style={{ color: "#005ea5" }}>
              Configurar dirección de la API
            </Link>
          </Text>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
