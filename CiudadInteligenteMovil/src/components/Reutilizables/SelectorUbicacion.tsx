import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import * as Location from "expo-location";
import { styles } from "../../styles/globalStyles";
import { Button } from "../ui/Button";
import { Mapa } from "./Mapa";
import { direccionDe, ubicacionActual } from "./ubicacion";
import { local } from "./SelectorUbicacion.styles";

// Selector de ubicación para formularios: mapa + botón "Usar mi ubicación".
// Al abrirse ubica al usuario solo si ya dio el permiso antes; si no, el permiso se pide
// recién al tocar el botón ("pedir en contexto", presentación Arquitectura de Permisos).
export function SelectorUbicacion({
  latitud,
  longitud,
  onCambio,
  error,
}: {
  latitud: number | null;
  longitud: number | null;
  onCambio: (latitud: number, longitud: number, direccion: string) => void;
  error?: string | null;
}) {
  const [aviso, setAviso] = useState<string | null>(null);
  const [buscando, setBuscando] = useState(false);

  async function elegir(lat: number, lng: number) {
    onCambio(lat, lng, await direccionDe(lat, lng));
  }

  async function ubicarme() {
    setAviso(null);
    setBuscando(true);
    const r = await ubicacionActual();
    setBuscando(false);
    if (typeof r === "string") setAviso(r);
    else await elegir(r.latitud, r.longitud);
  }

  useEffect(() => {
    if (latitud == null)
      void Location.getForegroundPermissionsAsync().then((p) => {
        if (p.granted) void ubicarme();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={local.contenedor}>
      <Mapa puntos={latitud != null && longitud != null ? [{ latitud, longitud, titulo: "Ubicación del problema" }] : []} onElegir={elegir} />
      <Button title={buscando ? "Buscando tu ubicación..." : "📍 Usar mi ubicación"} variant="outline" disabled={buscando} onPress={ubicarme} />
      <Text style={styles.small}>
        Toca el mapa para marcar dónde está el problema.
        {latitud != null && longitud != null ? ` Elegido: ${latitud.toFixed(5)}, ${longitud.toFixed(5)}` : ""}
      </Text>
      {aviso ? <Text style={styles.small}>{aviso}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}
