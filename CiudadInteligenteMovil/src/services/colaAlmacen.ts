// Estado en memoria de la cola y su persistencia en AsyncStorage (una cola por usuario).
import AsyncStorage from "@react-native-async-storage/async-storage";
import { EstadoCola, Pendiente } from "./colaTipos";
import { borrarFotos } from "./colaArchivos";

let usuario: number | null = null;
let estado: EstadoCola = { pendientes: [], sincronizando: false, mensaje: null, ultimaSincronizacion: null };
const oyentes = new Set<(e: EstadoCola) => void>();

const clave = () => `cola:${usuario}`;
const claveUltima = () => `ultimaSincronizacion:${usuario}`;

function publicar(cambios: Partial<EstadoCola>) {
  estado = { ...estado, ...cambios };
  oyentes.forEach((o) => o(estado));
}

export function escucharCola(fn: (e: EstadoCola) => void) {
  oyentes.add(fn);
  fn(estado);
  return () => {
    oyentes.delete(fn);
  };
}

export async function leerCola(): Promise<Pendiente[]> {
  if (usuario == null) return [];
  try {
    const texto = await AsyncStorage.getItem(clave());
    return texto ? JSON.parse(texto) : [];
  } catch {
    return [];
  }
}

export async function guardarCola(cola: Pendiente[]) {
  if (usuario == null) return;
  await AsyncStorage.setItem(clave(), JSON.stringify(cola));
  publicar({ pendientes: cola });
}

// Lo llama el contexto de sesión al entrar (Id del usuario) y al salir (null)
export async function setUsuarioCola(id: number | null) {
  usuario = id;
  const ultima = id == null ? null : await AsyncStorage.getItem(claveUltima());
  publicar({ pendientes: await leerCola(), mensaje: null, ultimaSincronizacion: ultima });
}

// Fecha de la última sincronización completa (se muestra en Cuenta)
export async function marcarSincronizado() {
  if (usuario == null) return;
  const ahora = new Date().toISOString();
  await AsyncStorage.setItem(claveUltima(), ahora);
  publicar({ ultimaSincronizacion: ahora });
}

export const getEstadoCola = () => estado;
export const publicarCola = publicar;

// Guarda el avance de un pendiente (por ejemplo, el reporte ya se creó y faltan fotos)
export async function actualizar(item: Pendiente) {
  await guardarCola((await leerCola()).map((p) => (p.id === item.id ? item : p)));
}

// Vuelve a habilitar un pendiente que agotó los intentos
export async function reintentar(id: string) {
  await guardarCola((await leerCola()).map((p) => (p.id === id ? { ...p, intentos: 0 } : p)));
}

// Quita el pendiente y borra las copias de sus fotos (ya subidas o descartadas)
export async function descartar(id: string) {
  const cola = await leerCola();
  borrarFotos(cola.find((p) => p.id === id)?.fotos ?? []);
  await guardarCola(cola.filter((p) => p.id !== id));
}
