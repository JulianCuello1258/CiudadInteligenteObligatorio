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
// si no, la automática.
export async function getApiUrl() {
  return (
    (await AsyncStorage.getItem(CLAVE_URL)) ||
    getApiUrlAutomatica() ||
    process.env.EXPO_PUBLIC_API_URL ||
    `http://192.168.1.10:${PUERTO_API}`
  ).replace(/\/$/, "");
}

export async function usaUrlManual() {
  return (await AsyncStorage.getItem(CLAVE_URL)) !== null;
}

export async function setApiUrl(url: string) {
  if (url.trim()) await AsyncStorage.setItem(CLAVE_URL, url.trim());
  else await AsyncStorage.removeItem(CLAVE_URL);
}
