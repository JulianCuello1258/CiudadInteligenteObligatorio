// Iniciar sesión (Pages/Cuenta/Login.razor)
import { KeyboardAvoidingView, Platform, ScrollView, Text, Image } from "react-native";
import { Link, Redirect } from "expo-router";
import { useLogin } from "../../hooks/useLogin";
import { Aviso, Button, Card, Field, styles } from "../../components/ui";
import { authStyles } from "./Auth.styles";

export default function LoginScreen() {
  const f = useLogin();
  if (f.redirigirA) return <Redirect href={f.redirigirA} />;

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.content, authStyles.centrado]} keyboardShouldPersistTaps="handled">
        <Image source={require("../../../assets/logo.png")} style={authStyles.logo} accessibilityLabel="Colonia Ciudad Inteligente" />
        <Card>
          <Text style={styles.kicker}>Acceso al Sistema</Text>
          <Text style={styles.title}>Iniciar Sesión</Text>
          <Text style={styles.sub}>Entra con tu correo y tu contraseña.</Text>
          <Aviso texto={f.error} />
          <Field label="Correo electrónico" value={f.email} onChangeText={f.setEmail} placeholder="Ingresa tu correo electrónico" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={f.errores.email} />
          <Field label="Contraseña" value={f.password} onChangeText={f.setPassword} placeholder="Ingresa tu contraseña" secureTextEntry error={f.errores.password} />
          <Button title={f.cargando ? "Entrando..." : "Entrar"} disabled={f.cargando} onPress={f.entrar} />
          <Text style={[styles.small, authStyles.pie]}>
            ¿No tienes cuenta?{" "}
            <Link href="/registro" style={authStyles.enlaceNegrita}>
              Regístrate aquí
            </Link>
          </Text>
          <Text style={[styles.small, authStyles.pie]}>
            <Link href="/cuenta-api" style={authStyles.enlace}>
              Configurar dirección de la API
            </Link>
          </Text>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
