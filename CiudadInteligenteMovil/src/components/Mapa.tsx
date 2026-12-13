import React from "react";
import { Platform, View } from "react-native";
import MapView, { Marker, MapPressEvent } from "react-native-maps";
import { LatitudInicial, LongitudInicial } from "./ubicacion";
import { local } from "./Mapa.styles";

// ---------------- Mapa (equivalente a wwwroot/mapa.js) ----------------
type Punto = { latitud: number; longitud: number; titulo?: string; descripcion?: string; onPress?: () => void };

// Mapa con marcadores. Si onElegir se pasa, tocar el mapa elige la ubicación (como el clic en la web).
export function Mapa({
  puntos = [],
  onElegir,
  alto = 280,
}: {
  puntos?: Punto[];
  onElegir?: (latitud: number, longitud: number) => void;
  alto?: number;
}) {
  const centro = puntos[0] ?? { latitud: LatitudInicial, longitud: LongitudInicial };
  const zoom = puntos.length > 0 ? 0.01 : 0.05;
  return (
    <View style={[local.contenedor, { height: alto }]}>
      <MapView
        style={local.mapa}
        region={{ latitude: centro.latitud, longitude: centro.longitud, latitudeDelta: zoom, longitudeDelta: zoom }}
        onPress={onElegir ? (e: MapPressEvent) => onElegir(e.nativeEvent.coordinate.latitude, e.nativeEvent.coordinate.longitude) : undefined}
        showsUserLocation={!!onElegir && Platform.OS !== "web"}
      >
        {puntos.map((p) => (
          <Marker
            key={`${p.latitud},${p.longitud},${p.titulo ?? ""}`}
            coordinate={{ latitude: p.latitud, longitude: p.longitud }}
            title={p.titulo}
            description={p.descripcion}
            onCalloutPress={p.onPress}
          />
        ))}
      </MapView>
    </View>
  );
}
