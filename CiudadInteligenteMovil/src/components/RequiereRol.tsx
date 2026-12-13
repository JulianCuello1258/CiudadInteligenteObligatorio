import React from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSesion } from "../context/SesionContext";
import { Rol } from "../types";
import { styles } from "../styles/globalStyles";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { Cargando } from "./ui/Cargando";
import { local } from "./RequiereRol.styles";

// ---------------- RequiereRol ----------------
// Protege una pantalla: solo muestra su contenido si hay sesión y el rol es el correcto.
// roles vacío = alcanza con estar logueado.
export function RequiereRol({ roles = [], children }: { roles?: Rol[]; children: React.ReactNode }) {
  const { listo, estaLogueado, tieneRol } = useSesion();
  const router = useRouter();
  if (!listo) return <Cargando />;
  if (!estaLogueado)
    return (
      <View style={local.contenedor}>
        <Card>
          <Text style={styles.kicker}>Acceso restringido</Text>
          <Text style={styles.h2}>Tienes que iniciar sesión</Text>
          <Text style={styles.sub}>Para ver esta parte necesitas una cuenta.</Text>
          <Button title="Iniciar Sesión" onPress={() => router.replace("/login")} />
          <Button title="Registrarse" variant="secondary" onPress={() => router.replace("/registro")} />
        </Card>
      </View>
    );
  if (roles.length > 0 && !tieneRol(...roles))
    return (
      <View style={local.contenedor}>
        <Card>
          <Text style={styles.kicker}>Acceso restringido</Text>
          <Text style={styles.h2}>No tienes permiso para ver esta pantalla</Text>
          <Text style={styles.sub}>Esta parte es solo para: {roles.join(", ")}.</Text>
          <Button title="Volver al inicio" onPress={() => router.replace("/")} />
        </Card>
      </View>
    );
  return <>{children}</>;
}
