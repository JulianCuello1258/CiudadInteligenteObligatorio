// URL de la API: automática (IP de la PC que sirve la app), manual (Cuenta) o por variable de entorno.
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

const CLAVE_URL = "apiUrl";

// Puerto donde se levanta la API para el celular (npm run api)
const PUERTO_API = process.env.EXPO_PUBLIC_API_PORT || "5050";

// Dirección automática: Expo Go sabe la IP de la PC desde donde se cargó la app
// (hostUri = "192.168.x.x:8081"). La API corre en esa misma PC, así que se usa esa IP
// con el puerto de la API. Así no hay que cambiar nada al cambiar de red (casa, instituto).
export function getApiUrlAutomatica(): string | null {
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return host ? `http://${host}:${PUERTO_API}` : null;
}

// Si se guardó una dirección a mano en "Dirección de la API", se usa esa;
// si no, la automática. En la app publicada solo se aceptan direcciones https://
// (Seguridad en APIs Móviles, lámina 6): las http:// se descartan.
export async function getApiUrl() {
  const candidatas = [
    await AsyncStorage.getItem(CLAVE_URL),
    getApiUrlAutomatica(),
    process.env.EXPO_PUBLIC_API_URL,
  ];
  const url = candidatas.find((u) => u && !errorUrlApi(u));
  // Sin dirección no se inventa una IP fija: se pide cargarla a mano
  if (!url) throw new Error("No hay una dirección para la API: cárgala en Cuenta > Dirección de la API (en la app publicada, con https://).");
  return url.replace(/\/$/, "");
}

export async function usaUrlManual() {
  return (await AsyncStorage.getItem(CLAVE_URL)) !== null;
}

// Seguridad en APIs Móviles (lámina 6): "Usar siempre https:// en producción".
// En desarrollo se permite http:// porque la API corre en la PC de la red local.
export function errorUrlApi(url: string, desarrollo = __DEV__): string | null {
  if (!/^https?:\/\/[^\s/]+/i.test(url)) return "La dirección debe empezar con http:// o https://";
  if (!desarrollo && !/^https:\/\//i.test(url)) return "En la app publicada la API tiene que usar https://";
  return null;
}

export async function setApiUrl(url: string) {
  const error = url.trim() ? errorUrlApi(url.trim()) : null;
  if (error) throw new Error(error);
  if (url.trim()) await AsyncStorage.setItem(CLAVE_URL, url.trim());
  else await AsyncStorage.removeItem(CLAVE_URL);
}
