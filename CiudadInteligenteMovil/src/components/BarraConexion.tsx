// Cartel de arriba del modo sin conexión: avisa si no hay red, si se están mostrando datos guardados
// y cuántos cambios faltan enviar (con el botón "Sincronizar ahora", como en el ejemplo de la clase 07).
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFechaCopia } from "../hooks/useConexion";
import { useColaSincronizacion } from "../hooks/useColaSincronizacion";
import { local } from "./BarraConexion.styles";
import { colors, hitSlop } from "../theme/theme";
import { useSesion } from "../context/SesionContext";

function fechaCorta(iso: string) {
  const d = new Date(iso);
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

export function BarraConexion() {
  const insets = useSafeAreaInsets();
  const { estaLogueado } = useSesion();
  const fechaCopia = useFechaCopia();
  const { conectado, pendientes, sincronizando, sincronizar } = useColaSincronizacion();
  const cantidad = estaLogueado ? pendientes.length : 0;

  if (conectado && !fechaCopia && cantidad === 0 && !sincronizando) return null;

  const lineas: string[] = [];
  if (!conectado) lineas.push("Sin conexión.");
  if (fechaCopia) lineas.push(`Mostrando datos guardados el ${fechaCorta(fechaCopia)}.`);
  if (sincronizando) lineas.push("Enviando cambios pendientes...");
  else if (cantidad > 0) lineas.push(`${cantidad} cambio(s) pendiente(s) de enviar.`);

  return (
    <View
      style={[local.barra, { backgroundColor: conectado ? colors.conexionConRed : colors.conexionSinRed, paddingTop: insets.top + 6 }]}
    >
      <Text style={local.texto}>{lineas.join(" ")}</Text>
      {conectado && cantidad > 0 && !sincronizando ? (
        <Pressable hitSlop={hitSlop} onPress={sincronizar} accessibilityRole="button" style={local.boton}>
          <Text style={local.botonTexto}>Sincronizar ahora</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
