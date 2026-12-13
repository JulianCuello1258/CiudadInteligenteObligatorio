// Notificaciones PUSH reales (clase 11, Ejemplo_SIGMA_Push_Real_Expo_SDK_58: src/push.ts).
// Solo funcionan en un development build (EAS) en un celular físico: en Expo Go no hay push remotas
// desde SDK 53, así que ahí la app sigue con los avisos locales (ver notificaciones.ts).
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { deleteJson, postSinRespuesta } from "./api";

const CLAVE_TOKEN = "pushToken";

export const esExpoGo = () => Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// Las push necesitan un build propio, un celular físico y el projectId de EAS (eas init)
export function pushDisponible() {
  return !esExpoGo() && Device.isDevice && !!projectId();
}

function projectId(): string | undefined {
  return Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
}

// Pide el token a Expo y lo guarda en la API (POST api/dispositivos/push-token).
// No pide el permiso: eso se hace desde el botón "Activar avisos" de Cuenta.
export async function registrarPush(): Promise<boolean> {
  if (!pushDisponible()) return false;
  try {
    const permiso = await Notifications.getPermissionsAsync();
    if (permiso.status !== "granted") return false;
    const token = (await Notifications.getExpoPushTokenAsync({ projectId: projectId() })).data;
    await postSinRespuesta("api/dispositivos/push-token", { token, plataforma: Platform.OS });
    await AsyncStorage.setItem(CLAVE_TOKEN, token);
    return true;
  } catch {
    return false; // sin conexión: se vuelve a intentar en el próximo inicio de sesión
  }
}

// Al cerrar sesión o desactivar avisos, este celular deja de recibir los avisos del usuario
export async function quitarPush() {
  const token = await AsyncStorage.getItem(CLAVE_TOKEN);
  if (!token) return;
  try {
    await deleteJson("api/dispositivos/push-token", { token, plataforma: Platform.OS });
  } catch {
    // Si no hay conexión, la API lo desactiva igual cuando Expo avise que el token ya no sirve
  }
  await AsyncStorage.removeItem(CLAVE_TOKEN);
}
