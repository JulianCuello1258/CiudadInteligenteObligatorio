// Cartel de arriba del modo sin conexión: avisa si no hay red, si se están mostrando datos guardados
// y cuántos cambios faltan enviar (con el botón "Sincronizar ahora", como en el ejemplo de la clase 07).
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCola, useConexion, useFechaCopia } from "../hooks/useConexion";
import { sincronizar } from "../services/cola";
import { useSesion } from "../context/SesionContext";

function fechaCorta(iso: string) {
  const d = new Date(iso);
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

export function BarraConexion() {
  const insets = useSafeAreaInsets();
  const { estaLogueado } = useSesion();
  const conectado = useConexion();
  const fechaCopia = useFechaCopia();
  const { pendientes, sincronizando } = useCola();
  const cantidad = estaLogueado ? pendientes.length : 0;

  if (conectado && !fechaCopia && cantidad === 0 && !sincronizando) return null;

  const lineas: string[] = [];
  if (!conectado) lineas.push("Sin conexión.");
  if (fechaCopia) lineas.push(`Mostrando datos guardados el ${fechaCorta(fechaCopia)}.`);
  if (sincronizando) lineas.push("Enviando cambios pendientes...");
  else if (cantidad > 0) lineas.push(`${cantidad} cambio(s) pendiente(s) de enviar.`);

  return (
    <View
      style={{
        backgroundColor: conectado ? "#8A5A00" : "#5B5B5B",
        paddingTop: insets.top + 6,
        paddingBottom: 6,
        paddingHorizontal: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
      }}
    >
      <Text style={{ color: "white", flex: 1, fontSize: 13 }}>{lineas.join(" ")}</Text>
      {conectado && cantidad > 0 && !sincronizando ? (
        <Pressable onPress={() => void sincronizar()} style={{ backgroundColor: "white", borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 }}>
          <Text style={{ color: "#003366", fontWeight: "700", fontSize: 12 }}>Sincronizar ahora</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
