// Segundo paso del login del administrador (Pages/Cuenta/CodigoVerificacion.razor):
// además del usuario y la contraseña, ingresa el código de un solo uso que llegó al correo.
import { KeyboardAvoidingView, Platform, ScrollView, Text } from "react-native";
import { Link } from "expo-router";
import { useVerificarCodigo } from "../../hooks/useVerificarCodigo";
import { Aviso, Button, Card, Field, styles } from "../../components/ui";
import { authStyles } from "./Auth.styles";

export default function VerificarCodigoScreen() {
  const f = useVerificarCodigo();

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={styles.kicker}>Verificación de Identidad</Text>
          <Text style={styles.title}>Código de acceso</Text>
          <Text style={styles.sub}>
            Por seguridad, a los administradores les enviamos un código de 6 caracteres al correo cada vez que inician sesión.
          </Text>
          <Aviso texto={f.error} />
          <Field label="Correo electrónico" value={f.email} onChangeText={f.setEmail} keyboardType="email-address" autoCapitalize="none" error={f.errores.email} />
          <Field
            label="Código"
            value={f.codigo}
            onChangeText={f.setCodigo}
            maxLength={6}
            placeholder="------"
            autoCapitalize="characters"
            autoComplete="one-time-code"
            style={authStyles.codigo}
            error={f.errores.codigo}
          />
          <Button title={f.cargando ? "Verificando..." : "Entrar"} disabled={f.cargando} onPress={f.verificar} />
          <Text style={[styles.small, authStyles.pie]}>
            ¿No te llegó el código?{" "}
            <Link href="/login" style={authStyles.enlaceNegrita}>
              Vuelve a iniciar sesión
            </Link>{" "}
            y te mandamos uno nuevo.
          </Text>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
