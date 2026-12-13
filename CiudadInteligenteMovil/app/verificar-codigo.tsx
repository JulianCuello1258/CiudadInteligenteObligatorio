// Segundo paso del login del administrador (Pages/Cuenta/CodigoVerificacion.razor):
// además del usuario y la contraseña, ingresa el código de un solo uso que llegó al correo.
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text } from "react-native";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { authApi } from "../src/services";
import { ApiError } from "../src/services/api";
import { useSesion } from "../src/context/SesionContext";
import { Aviso, Button, Card, Field, styles } from "../src/components/ui";

export default function VerificarCodigo() {
  const router = useRouter();
  const { iniciar } = useSesion();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? "");
  const [codigo, setCodigo] = useState("");
  const [errores, setErrores] = useState<{ email?: string; codigo?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function verificar() {
    const v: typeof errores = {};
    if (!email.trim()) v.email = "El correo es obligatorio";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) v.email = "Correo no válido";
    if (!codigo.trim()) v.codigo = "El código es obligatorio";
    else if (codigo.trim().length !== 6) v.codigo = "El código tiene 6 caracteres";
    setErrores(v);
    if (Object.keys(v).length) return;

    setCargando(true);
    setError(null);
    try {
      const respuesta = await authApi.verificarCodigo(email.trim(), codigo.trim());
      if (!respuesta || !respuesta.accessToken) {
        setError("El código es incorrecto o ya venció. Vuelve a iniciar sesión para recibir uno nuevo.");
        return;
      }
      await iniciar(respuesta);
      router.replace("/gestion");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No se pudo verificar el código. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={styles.kicker}>Verificación de Identidad</Text>
          <Text style={styles.title}>Código de acceso</Text>
          <Text style={styles.sub}>
            Por seguridad, a los administradores les enviamos un código de 6 caracteres al correo cada vez que inician sesión.
          </Text>
          <Aviso texto={error} />
          <Field label="Correo electrónico" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" error={errores.email} />
          <Field
            label="Código"
            value={codigo}
            onChangeText={setCodigo}
            maxLength={6}
            placeholder="------"
            autoCapitalize="characters"
            autoComplete="one-time-code"
            style={{ textAlign: "center", fontWeight: "700", letterSpacing: 6 }}
            error={errores.codigo}
          />
          <Button title={cargando ? "Verificando..." : "Entrar"} disabled={cargando} onPress={verificar} />
          <Text style={[styles.small, { textAlign: "center" }]}>
            ¿No te llegó el código?{" "}
            <Link href="/login" style={{ color: "#005ea5", fontWeight: "700" }}>
              Vuelve a iniciar sesión
            </Link>{" "}
            y te mandamos uno nuevo.
          </Text>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
