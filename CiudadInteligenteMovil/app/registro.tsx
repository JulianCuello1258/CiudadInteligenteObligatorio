// Crear una cuenta de ciudadano (Pages/Cuenta/Registro.razor)
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text } from "react-native";
import { Link, useRouter } from "expo-router";
import { authApi } from "../src/services";
import { ApiError } from "../src/services/api";
import { Aviso, Button, Card, Field, styles } from "../src/components/ui";

const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export default function Registro() {
  const router = useRouter();
  const [modelo, setModelo] = useState({ nombre: "", email: "", password: "", confirmarPassword: "" });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const set = (campo: keyof typeof modelo) => (v: string) => setModelo((m) => ({ ...m, [campo]: v }));

  async function registrar() {
    const v: Record<string, string> = {};
    if (!modelo.nombre.trim()) v.nombre = "El nombre es obligatorio";
    if (!modelo.email.trim()) v.email = "El correo es obligatorio";
    else if (!emailValido(modelo.email)) v.email = "Correo no válido";
    if (!modelo.password) v.password = "La contraseña es obligatoria";
    else if (modelo.password.length < 8) v.password = "La contraseña debe tener al menos 8 caracteres";
    if (modelo.confirmarPassword !== modelo.password) v.confirmarPassword = "Las contraseñas no coinciden";
    setErrores(v);
    if (Object.keys(v).length) return;

    setCargando(true);
    setError(null);
    try {
      const ok = await authApi.registrar(modelo.nombre.trim(), modelo.email.trim(), modelo.password);
      if (!ok) {
        setError("El correo ya está registrado.");
        return;
      }
      router.replace("/login");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No fué posible crear la cuenta. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={styles.kicker}>Registro Ciudadano</Text>
          <Text style={styles.title}>Crear una cuenta</Text>
          <Text style={styles.sub}>Completa tus datos para crear reportes y seguirlos.</Text>
          <Aviso texto={error} />
          <Field label="Nombre completo" value={modelo.nombre} onChangeText={set("nombre")} placeholder="Ingresa tu nombre completo" error={errores.nombre} />
          <Field label="Correo electrónico" value={modelo.email} onChangeText={set("email")} placeholder="Ingresa tu correo electrónico" keyboardType="email-address" autoCapitalize="none" error={errores.email} />
          <Field label="Contraseña" value={modelo.password} onChangeText={set("password")} placeholder="Mínimo 8 caracteres" secureTextEntry error={errores.password} />
          <Field label="Confirmar contraseña" value={modelo.confirmarPassword} onChangeText={set("confirmarPassword")} placeholder="Repite la contraseña" secureTextEntry error={errores.confirmarPassword} />
          <Button title={cargando ? "Registrando..." : "Registrarse"} disabled={cargando} onPress={registrar} />
          <Text style={[styles.small, { textAlign: "center" }]}>
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" style={{ color: "#005ea5", fontWeight: "700" }}>
              Inicia sesión
            </Link>
          </Text>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
