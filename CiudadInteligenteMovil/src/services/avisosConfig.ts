// Configuración de los avisos: canal de Android, permiso y activación (clase 11).
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { quitarPush, registrarPush } from "./push";

export const CANAL = "reportes";
const CLAVE_ACTIVOS = "avisosActivos";

// Cómo se muestra un aviso con la app abierta (igual que el ejemplo de la clase 11)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Android necesita un canal para mostrar notificaciones.
// No se pasa sound: "default" (como en el ejemplo de la clase 11) porque en Expo Go para Android esa
// opción hace fallar setNotificationChannelAsync; sin "sound", Android ya usa el sonido por defecto.
export async function configurarCanal() {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: "Avisos de reportes",
      // Falso positivo de eslint-plugin-import: expo-notifications exporta AndroidImportance como enum de TypeScript
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
    });
  } catch {
    // Si el canal no se pudo crear, la app sigue funcionando; solo no se muestran avisos
  }
}

export async function avisosActivos() {
  return (await AsyncStorage.getItem(CLAVE_ACTIVOS)) === "1";
}

// Se pide el permiso desde un botón (en contexto), nunca al abrir la app por primera vez.
// Devuelve "granted", "denied" o "bloqueado" (ya no se puede volver a preguntar).
export async function activarAvisos(): Promise<"granted" | "denied" | "bloqueado"> {
  await configurarCanal();
  const actual = await Notifications.getPermissionsAsync();
  const resultado = actual.status === "granted" ? actual : await Notifications.requestPermissionsAsync();
  if (resultado.status !== "granted") return resultado.canAskAgain ? "denied" : "bloqueado";
  await AsyncStorage.setItem(CLAVE_ACTIVOS, "1");
  await registrarPush();
  return "granted";
}

export async function desactivarAvisos() {
  await AsyncStorage.removeItem(CLAVE_ACTIVOS);
  await quitarPush();
}
