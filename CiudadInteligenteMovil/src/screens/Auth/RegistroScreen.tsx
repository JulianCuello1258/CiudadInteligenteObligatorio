// Crear una cuenta de ciudadano (Pages/Cuenta/Registro.razor)
import { KeyboardAvoidingView, Platform, ScrollView, Text, Image } from "react-native";
import { Link } from "expo-router";
import { useRegistro } from "../../hooks/useRegistro";
import { Aviso, Button, Card, Field, styles } from "../../components/ui";
import { authStyles } from "./Auth.styles";

export default function RegistroScreen() {
  const { modelo, set, errores, error, cargando, registrar } = useRegistro();

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Image source={require("../../../assets/logo.png")} style={authStyles.logo} accessibilityLabel="Colonia Ciudad Inteligente" />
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
          <Text style={[styles.small, authStyles.pie]}>
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" style={authStyles.enlaceNegrita}>
              Inicia sesión
            </Link>
          </Text>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
