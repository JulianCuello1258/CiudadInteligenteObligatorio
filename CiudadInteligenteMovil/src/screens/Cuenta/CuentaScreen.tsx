// Datos de quien está logueado y cerrar sesión (Layout/BarraUsuario.razor)
import { ScrollView, Text, View } from "react-native";
import { iniciales } from "../../constants/catalogos";
import { Aviso, Button, Card, styles } from "../../components/ui";
import { Pendientes } from "../../components/Pendientes";
import { useCuenta } from "../../hooks/useCuenta";
import { cuentaStyles as s } from "./Cuenta.styles";
import { textoNotificaciones } from "./cuenta.textos";

export default function CuentaScreen() {
  const c = useCuenta();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={s.tarjeta}>
        <View style={s.avatar}>
          <Text style={s.iniciales}>{iniciales(c.sesion?.nombre)}</Text>
        </View>
        <Text style={styles.h2}>{c.sesion?.nombre}</Text>
        <Text style={styles.sub}>{c.sesion?.rol}</Text>
      </Card>
      <Pendientes />
      <Card>
        <Text style={styles.h2}>Notificaciones</Text>
        <Text style={styles.sub}>{textoNotificaciones(c.sesion?.rol)}</Text>
        <Aviso tipo="warn" texto={c.mensaje} />
        <Button title={c.avisos ? "Desactivar notificaciones" : "Activar notificaciones"} variant={c.avisos ? "outline" : "primary"} onPress={c.cambiarAvisos} />
      </Card>
      <Button title="Configurar API" variant="secondary" onPress={c.configurarApi} />
      <Button title="Cerrar sesión" variant="danger" onPress={c.cerrarSesion} />
    </ScrollView>
  );
}
