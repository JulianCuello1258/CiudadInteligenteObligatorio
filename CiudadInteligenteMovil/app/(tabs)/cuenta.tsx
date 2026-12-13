// Datos de quien está logueado y cerrar sesión (Layout/BarraUsuario.razor)
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSesion } from "../../src/context/SesionContext";
import { iniciales } from "../../src/constants/catalogos";
import { Aviso, Button, Card, colors, styles } from "../../src/components/ui";
import { avisarPermisoBloqueado } from "../../src/components/Reutilizables";
import { Pendientes } from "../../src/components/Pendientes";
import { activarAvisos, avisosActivos, desactivarAvisos, revisarCambios } from "../../src/services/notificaciones";

export default function Cuenta() {
  const router = useRouter();
  const { sesion, cerrar } = useSesion();
  const [avisos, setAvisos] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    avisosActivos().then(setAvisos);
  }, []);

  async function cambiarAvisos() {
    setMensaje(null);
    if (avisos) {
      await desactivarAvisos();
      setAvisos(false);
      return;
    }
    const r = await activarAvisos();
    if (r === "granted") {
      setAvisos(true);
      if (sesion) revisarCambios(sesion).catch(() => {});
    } else if (r === "bloqueado") {
      avisarPermisoBloqueado("las notificaciones");
    } else {
      setMensaje("Sin permiso no se pueden mostrar avisos.");
    }
  }

  async function cerrarSesion() {
    await cerrar();
    router.replace("/login");
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={{ alignItems: "center" }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: "white", fontSize: 24, fontWeight: "700" }}>{iniciales(sesion?.nombre)}</Text>
        </View>
        <Text style={styles.h2}>{sesion?.nombre}</Text>
        <Text style={styles.sub}>{sesion?.rol}</Text>
      </Card>
      <Pendientes />
      <Card>
        <Text style={styles.h2}>Notificaciones</Text>
        <Text style={styles.sub}>
          {sesion?.rol === "Administrador"
            ? "Te notificamos cuando entra un reporte nuevo."
            : sesion?.rol === "Empleado"
              ? "Te notificamos cuando te asignan una tarea o uno de tus reportes cambia de estado."
              : "Te notificamos cuando uno de tus reportes cambia de estado."}{" "}
          La app revisa los cambios mientras está abierta y cada vez que vuelves a ella.
        </Text>
        <Aviso tipo="warn" texto={mensaje} />
        <Button title={avisos ? "Desactivar notificaciones" : "Activar notificaciones"} variant={avisos ? "outline" : "primary"} onPress={cambiarAvisos} />
      </Card>
      <Button title="Configurar API" variant="secondary" onPress={() => router.push("/cuenta-api")} />
      <Button title="Cerrar sesión" variant="danger" onPress={cerrarSesion} />
    </ScrollView>
  );
}
