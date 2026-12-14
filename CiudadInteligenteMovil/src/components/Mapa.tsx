import React, { useEffect, useMemo, useRef } from "react";
import { Text, TurboModuleRegistry, View } from "react-native";
import type { WebView as WebViewTipo, WebViewMessageEvent, WebViewProps } from "react-native-webview";
import { LatitudInicial, LongitudInicial } from "./ubicacion";
import { local } from "./Mapa.styles";

// ---------------- Mapa (el mismo de la web: wwwroot/mapa.js) ----------------
// Leaflet con OpenStreetMap dentro de un WebView. No usa Google Maps, así que no necesita clave.
type Punto = { latitud: number; longitud: number; titulo?: string; descripcion?: string; onPress?: () => void };

// El WebView es nativo: si el development build instalado no lo trae, se muestra un aviso
// en lugar de cerrar la app (mismo criterio que con expo-image-manipulator).
type ComponenteWebView = React.ComponentType<WebViewProps & { ref?: React.Ref<WebViewTipo> }>;
const WebView: ComponenteWebView | null = TurboModuleRegistry.get("RNCWebViewModule")
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    ((require("react-native-webview") as { WebView: unknown }).WebView as ComponenteWebView)
  : null;

const escapar = (s = "") => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Página con Leaflet, igual que la web: tiles de OpenStreetMap y un marcador por punto.
// Tocar el mapa avisa a la app con postMessage, como el clic que llama a UbicacionElegida en la web.
export function htmlMapa(lat: number, lng: number, zoom: number, elegible: boolean) {
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#mapa{height:100%;margin:0}</style></head><body><div id="mapa"></div><script>
var mapa = L.map('mapa').setView([${lat}, ${lng}], ${zoom});
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(mapa);
var capa = L.layerGroup().addTo(mapa);
function enviar(d) { window.ReactNativeWebView.postMessage(JSON.stringify(d)); }
window.ponerPuntos = function (puntos, centrar) {
  capa.clearLayers();
  puntos.forEach(function (p, i) {
    var m = L.marker([p.lat, p.lng]).addTo(capa);
    if (p.html) m.bindPopup(p.html).on('popupopen', function () { enviar({ tipo: 'punto', i: i }); });
  });
  if (centrar && puntos.length) mapa.setView([puntos[0].lat, puntos[0].lng], Math.max(mapa.getZoom(), 16));
};
${elegible ? "mapa.on('click', function (e) { enviar({ tipo: 'elegir', lat: e.latlng.lat, lng: e.latlng.lng }); });" : ""}
enviar({ tipo: 'listo' });
</script></body></html>`;
}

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
  const web = useRef<WebViewTipo>(null);
  const listo = useRef(false);
  const inicial = puntos[0] ?? { latitud: LatitudInicial, longitud: LongitudInicial };
  // El HTML se arma una sola vez; los cambios de puntos se mandan con injectJavaScript
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const html = useMemo(() => htmlMapa(inicial.latitud, inicial.longitud, puntos.length ? 16 : 13, !!onElegir), []);
  const datos = JSON.stringify(
    puntos.map((p) => ({
      lat: p.latitud,
      lng: p.longitud,
      html: p.titulo ? `<b>${escapar(p.titulo)}</b>${p.descripcion ? `<br>${escapar(p.descripcion)}` : ""}` : "",
    })),
  );

  useEffect(() => {
    if (listo.current) web.current?.injectJavaScript(`window.ponerPuntos(${datos}, true); true;`);
  }, [datos]);

  function alMensaje(e: WebViewMessageEvent) {
    const m = JSON.parse(e.nativeEvent.data) as { tipo: string; lat?: number; lng?: number; i?: number };
    if (m.tipo === "listo") {
      listo.current = true;
      web.current?.injectJavaScript(`window.ponerPuntos(${datos}, false); true;`);
    } else if (m.tipo === "elegir" && onElegir && m.lat != null && m.lng != null) onElegir(m.lat, m.lng);
    else if (m.tipo === "punto" && m.i != null) puntos[m.i]?.onPress?.();
  }

  return (
    <View style={[local.contenedor, { height: alto }]}>
      {WebView ? (
        <WebView
          ref={web}
          style={local.mapa}
          originWhitelist={["*"]}
          source={{ html }}
          onMessage={alMensaje}
          nestedScrollEnabled
        />
      ) : (
        <View style={local.sinMapa}>
          <Text style={local.sinMapaTexto}>El mapa necesita la versión nueva de la app. Mientras tanto, usa “Usar mi ubicación”.</Text>
        </View>
      )}
    </View>
  );
}
