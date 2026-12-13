// Equivalentes móviles de Components/Reutilizables de la web:
// AltaFotos, GaleriaFotos, ReporteCard, RequiereRol, Confirmacion y el mapa (mapa.js).
import React, { useEffect, useState } from "react";
import { Alert, Image, Linking, Platform, Pressable, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import MapView, { Marker, MapPressEvent } from "react-native-maps";
import { useRouter } from "expo-router";
import { FotoLocal } from "../services/api";
import { reporteApi } from "../services";
import { FotoDto, ReporteReadDto } from "../types";
import { useSesion } from "../context/SesionContext";
import { duracion, fechaHora, fecha, tiempoResolucion } from "../constants/catalogos";
import { Aviso, Button, Card, Cargando, colors, EstadoPill, PrioridadTag, styles, Tag } from "./ui";

// ---------------- Confirmacion ----------------
// Cuadro "¿Estás seguro?". En el celular se usa el diálogo nativo (Alert).
export function confirmar(mensaje: string, textoConfirmar = "Confirmar"): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert("Confirmar acción", mensaje, [
      { text: "Cancelar", style: "cancel", onPress: () => resolve(false) },
      { text: textoConfirmar, onPress: () => resolve(true) },
    ]);
  });
}

// ---------------- AltaFotos ----------------
// Deja elegir entre sacar una foto con la cámara o elegirla de la galería (expo-image-picker).
// Valida cantidad y tamaño (5 MB). No sube nada: le pasa a la pantalla la lista con onCambio.
// maxFotos = null -> sin límite de cantidad (avances, informes y solución).
export function AltaFotos({
  fotos,
  onCambio,
  maxFotos = 5,
  maxTamanio = 5 * 1024 * 1024,
}: {
  fotos: FotoLocal[];
  onCambio: (f: FotoLocal[]) => void;
  maxFotos?: number | null;
  maxTamanio?: number;
}) {
  const [error, setError] = useState<string | null>(null);

  async function elegir(origen: "camara" | "galeria") {
    setError(null);
    if (maxFotos != null && fotos.length >= maxFotos) {
      setError(`Solo se permiten hasta ${maxFotos} fotos.`);
      return;
    }
    // La galería usa el selector de fotos del sistema, que no necesita permiso (clase de permisos).
    if (origen === "camara") {
      const sinPermiso = await permisoCamara();
      if (sinPermiso) {
        setError(sinPermiso);
        return;
      }
    }
    const r =
      origen === "camara"
        ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            quality: 0.7,
            allowsMultipleSelection: maxFotos == null || maxFotos > 1,
            selectionLimit: maxFotos == null ? 0 : maxFotos - fotos.length,
          });
    if (r.canceled) return;
    const nuevas: FotoLocal[] = [];
    for (const a of r.assets) {
      if (a.fileSize && a.fileSize > maxTamanio) {
        setError(`${a.fileName ?? "La foto"}: supera el tamaño máximo (${maxTamanio / 1024 / 1024} MB).`);
        return;
      }
      nuevas.push({ uri: a.uri, nombre: a.fileName || `foto_${Date.now()}.jpg`, tipo: a.mimeType || "image/jpeg" });
    }
    const todas = [...fotos, ...nuevas];
    if (maxFotos != null && todas.length > maxFotos) {
      setError(`Solo se permiten hasta ${maxFotos} fotos.`);
      return;
    }
    onCambio(todas);
  }

  return (
    <View style={{ gap: 8 }}>
      <View style={[styles.row, { flexWrap: "nowrap" }]}>
        <Button title="📷 Cámara" variant="outline" onPress={() => elegir("camara")} style={{ flex: 1 }} />
        <Button title="🖼 Galería" variant="outline" onPress={() => elegir("galeria")} style={{ flex: 1 }} />
      </View>
      <Text style={styles.small}>
        Saca una foto con la cámara o elígela de la galería. {maxFotos != null ? `Hasta ${maxFotos} fotos` : "Fotos"} de máximo{" "}
        {maxTamanio / 1024 / 1024} MB cada una. Quedan "sin verificar" hasta que las revise un administrador.
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {fotos.length > 0 ? (
        <View style={styles.row}>
          {fotos.map((f, i) => (
            <Pressable key={f.uri + i} onLongPress={() => onCambio(fotos.filter((_, j) => j !== i))}>
              <Image source={{ uri: f.uri }} style={{ width: 72, height: 72, borderRadius: 6 }} />
            </Pressable>
          ))}
          <Text style={styles.small}>Mantén apretada una foto para quitarla.</Text>
        </View>
      ) : null}
    </View>
  );
}

// ---------------- GaleriaFotos ----------------
// Muestra las fotos de un reporte o de un avance con su estado.
// Si puedeVerificar (administrador), cada foto sin verificar tiene su botón.
export function GaleriaFotos({
  fotos,
  reporteId,
  puedeVerificar = false,
  mostrarAutor = false,
  textoVacio = "Sin fotos.",
  onVerificada,
}: {
  fotos: FotoDto[];
  reporteId: number;
  puedeVerificar?: boolean;
  mostrarAutor?: boolean;
  textoVacio?: string;
  onVerificada?: () => void;
}) {
  const [verificando, setVerificando] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function verificar(foto: FotoDto) {
    setError(null);
    setVerificando(foto.id);
    try {
      await reporteApi.verificarFoto(reporteId, foto.id);
      foto.verificada = true;
      onVerificada?.();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setVerificando(null);
    }
  }

  if (fotos.length === 0) return <Text style={styles.sub}>{textoVacio}</Text>;
  return (
    <View style={{ gap: 8 }}>
      <Aviso texto={error} />
      <View style={styles.row}>
        {fotos.map((foto) => (
          <View key={foto.id} style={{ width: 150, gap: 4 }}>
            <Pressable onPress={() => Linking.openURL(foto.url)}>
              <Image source={{ uri: foto.url }} style={{ width: 150, height: 110, borderRadius: 8, backgroundColor: colors.border }} />
            </Pressable>
            {foto.verificada ? <Tag texto="Verificada" tipo="ok" /> : <Tag texto="Sin verificar" tipo="warn" />}
            <Text style={styles.small}>
              {fechaHora(foto.fechaRegistro)}
              {mostrarAutor && foto.autor ? ` · ${foto.autor}` : ""}
            </Text>
            {puedeVerificar && !foto.verificada ? (
              <Button
                title={verificando === foto.id ? "Guardando..." : "Marcar verificada"}
                variant="outline"
                disabled={verificando === foto.id}
                onPress={() => verificar(foto)}
              />
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}

// ---------------- ReporteCard ----------------
// Tarjeta de un reporte en los listados. El autor solo se ve si mostrarAutor (administrador).
export function ReporteCard({
  reporte,
  onVerDetalle,
  textoBoton = "Ver detalle",
  mostrarAutor = false,
  empleadoId,
}: {
  reporte: ReporteReadDto;
  onVerDetalle: (id: number) => void;
  textoBoton?: string;
  mostrarAutor?: boolean;
  empleadoId?: number;
}) {
  const esLider = empleadoId != null && reporte.empleados?.some((e) => e.empleadoId === empleadoId && e.esLider);
  const tiempo = tiempoResolucion(reporte);
  return (
    <Card>
      <View style={styles.row}>
        <Text style={[styles.small, { fontWeight: "700", color: colors.blue }]}>#{reporte.id}</Text>
        {esLider ? <Tag texto="Eres el líder" tipo="gold" /> : null}
        {reporte.reabierto ? <Tag texto="Reabierto" tipo="warn" /> : null}
      </View>
      <Text style={styles.h2}>
        {reporte.categoria} · {reporte.tipoProblema}
      </Text>
      <View style={[styles.row, { gap: 12 }]}>
        {reporte.prioridad ? <PrioridadTag prioridad={reporte.prioridad} /> : null}
        <EstadoPill estado={reporte.estado} />
      </View>
      <View style={{ gap: 2 }}>
        <Text style={styles.text}>
          <Text style={styles.bold}>Ubicación: </Text>
          {reporte.direccion || "-"}
        </Text>
        <Text style={styles.text}>
          <Text style={styles.bold}>Fecha: </Text>
          {fecha(reporte.fechaRegistro)}
        </Text>
        {tiempo != null ? (
          <Text style={styles.text}>
            <Text style={styles.bold}>Resuelto en: </Text>
            {duracion(tiempo)}
          </Text>
        ) : null}
        {reporte.reportePrincipalId ? (
          <Text style={styles.text}>
            <Text style={styles.bold}>Duplicado de: </Text>#{reporte.reportePrincipalId}
          </Text>
        ) : null}
        {reporte.recursos?.length > 0 ? (
          <Text style={styles.text}>
            <Text style={styles.bold}>Recursos: </Text>
            {reporte.recursos.map((r) => r.nombre).join(", ")}
          </Text>
        ) : null}
        {mostrarAutor && reporte.autor ? (
          <Text style={styles.text}>
            <Text style={styles.bold}>Autor: </Text>
            {reporte.autor}
          </Text>
        ) : null}
      </View>
      <Button title={textoBoton} variant="outline" onPress={() => onVerDetalle(reporte.id)} />
    </Card>
  );
}

// ---------------- RequiereRol ----------------
// Protege una pantalla: solo muestra su contenido si hay sesión y el rol es el correcto.
// roles vacío = alcanza con estar logueado.
export function RequiereRol({ roles = [], children }: { roles?: string[]; children: React.ReactNode }) {
  const { listo, estaLogueado, tieneRol } = useSesion();
  const router = useRouter();
  if (!listo) return <Cargando />;
  if (!estaLogueado)
    return (
      <View style={{ padding: 16 }}>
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
      <View style={{ padding: 16 }}>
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

// Permiso negado para siempre (el sistema ya no vuelve a preguntar): se ofrece ir a los Ajustes
// de la app, como en el ejemplo de Mapa y Ubicación de la clase 10.
export function avisarPermisoBloqueado(que: string) {
  Alert.alert("Permiso bloqueado", `Para usar ${que} debes habilitar el permiso desde los ajustes de la aplicación.`, [
    { text: "Cancelar", style: "cancel" },
    { text: "Abrir Ajustes", onPress: () => Linking.openSettings() },
  ]);
}

// "Explicar antes" (presentación Arquitectura de Permisos, camino dorado paso 2, y Guía UX de
// Hardware, paso 2): antes del diálogo del sistema se muestra un aviso propio con el motivo.
// Devuelve true si el usuario toca "Continuar".
export function explicarAntes(titulo: string, motivo: string): Promise<boolean> {
  return new Promise((resolve) =>
    Alert.alert(
      titulo,
      `${motivo}\n\nA continuación el celular te va a pedir el permiso.`,
      [
        { text: "Ahora no", style: "cancel", onPress: () => resolve(false) },
        { text: "Continuar", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    )
  );
}

// Permiso de cámara con el ciclo de la clase: verificar, explicar, solicitar, interpretar.
// Devuelve null si se puede usar la cámara, o el mensaje para mostrar si no.
export async function permisoCamara(): Promise<string | null> {
  let permiso = await ImagePicker.getCameraPermissionsAsync();
  if (!permiso.granted && permiso.canAskAgain) {
    const seguir = await explicarAntes(
      "Usar la cámara",
      "La app usa la cámara solo para fotografiar el problema o el trabajo realizado."
    );
    if (!seguir) return "Sin permiso de cámara. Puedes elegir una foto de la galería.";
    permiso = await ImagePicker.requestCameraPermissionsAsync();
  }
  if (!permiso.granted) {
    if (!permiso.canAskAgain) avisarPermisoBloqueado("la cámara");
    return "No hay permiso para usar la cámara. Puedes elegir una foto de la galería.";
  }
  return null;
}

// ---------------- Mapa (equivalente a wwwroot/mapa.js) ----------------
// Centro inicial de la web: Colonia del Sacramento
export const LatitudInicial = -34.4626;
export const LongitudInicial = -57.84;

// Pide permiso y devuelve la ubicación actual del celular (patrón locationService.ts, clase 10)
export async function ubicacionActual(): Promise<{ latitud: number; longitud: number } | string> {
  let permiso = await Location.getForegroundPermissionsAsync();
  if (!permiso.granted && permiso.canAskAgain) {
    const seguir = await explicarAntes(
      "Usar tu ubicación",
      "La app usa tu ubicación solo para marcar en el mapa dónde está el problema, mientras la usas."
    );
    if (!seguir) return "Sin permiso de ubicación. Marca el lugar tocando el mapa.";
    permiso = await Location.requestForegroundPermissionsAsync();
  }
  if (!permiso.granted) {
    if (!permiso.canAskAgain) avisarPermisoBloqueado("la ubicación");
    return "La app no tiene permiso para acceder a la ubicación. Marca el lugar tocando el mapa.";
  }
  if (!(await Location.hasServicesEnabledAsync())) return "Activa la ubicación o el GPS del celular e intenta nuevamente.";
  try {
    const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return { latitud: p.coords.latitude, longitud: p.coords.longitude };
  } catch {
    return "No se pudo obtener tu ubicación. Marca el lugar tocando el mapa.";
  }
}

// Dirección aproximada de un punto (la web usaba la geocodificación inversa de OpenStreetMap)
export async function direccionDe(latitud: number, longitud: number): Promise<string> {
  try {
    const [d] = await Location.reverseGeocodeAsync({ latitude: latitud, longitude: longitud });
    if (!d) return "";
    return [d.street && (d.streetNumber ? `${d.street} ${d.streetNumber}` : d.street), d.city].filter(Boolean).join(", ");
  } catch {
    return "";
  }
}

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
    <View style={{ height: alto, borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: colors.border }}>
      <MapView
        style={{ flex: 1 }}
        region={{ latitude: centro.latitud, longitude: centro.longitud, latitudeDelta: zoom, longitudeDelta: zoom }}
        onPress={onElegir ? (e: MapPressEvent) => onElegir(e.nativeEvent.coordinate.latitude, e.nativeEvent.coordinate.longitude) : undefined}
        showsUserLocation={!!onElegir && Platform.OS !== "web"}
      >
        {puntos.map((p, i) => (
          <Marker
            key={`${p.latitud},${p.longitud}-${i}`}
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
    <View style={{ gap: 8 }}>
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
