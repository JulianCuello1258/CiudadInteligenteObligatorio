// Copia local de los datos (modo sin conexión, clase 07: SIGMA_Opcion_1_Express_PostgreSQL_AsyncStorage).
// Cada respuesta GET que llega bien de la API se guarda en AsyncStorage. Si después no hay conexión,
// getJson (api.ts) devuelve esa copia en lugar de fallar, y el cartel de conexión avisa que son datos guardados.
// Las copias se guardan por usuario, para que otro usuario del mismo celular no vea datos ajenos.
import AsyncStorage from "@react-native-async-storage/async-storage";

let usuario: number | null = null;

// Lo llama el contexto de sesión al entrar (Id del usuario) y al salir (null)
export function setUsuarioCopia(id: number | null) {
  usuario = id;
  avisarCopia(null);
}

const clave = (ruta: string) => `copia:${usuario}:${ruta}`;

export async function guardarCopia(ruta: string, datos: unknown) {
  if (usuario == null) return;
  try {
    await AsyncStorage.setItem(clave(ruta), JSON.stringify({ fecha: new Date().toISOString(), datos }));
  } catch {
    // Si no se pudo guardar la copia, la app sigue funcionando con conexión
  }
}

export async function leerCopia<T>(ruta: string): Promise<{ fecha: string; datos: T } | null> {
  if (usuario == null) return null;
  try {
    const texto = await AsyncStorage.getItem(clave(ruta));
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

// Fecha de la copia que se está mostrando (null = los datos vienen de la API)
let fechaCopia: string | null = null;
const oyentes = new Set<(fecha: string | null) => void>();

export function avisarCopia(fecha: string | null) {
  if (fecha === fechaCopia) return;
  fechaCopia = fecha;
  oyentes.forEach((o) => o(fecha));
}

export function escucharCopia(fn: (fecha: string | null) => void) {
  oyentes.add(fn);
  fn(fechaCopia);
  return () => {
    oyentes.delete(fn);
  };
}
