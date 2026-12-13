// Revisión de cambios: compara lo que devuelve la API con lo guardado y manda avisos locales.
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import type { DatosSesion } from "../context/SesionContext";
import { avisosActivos, CANAL } from "./avisosConfig";
import { datosDelRol } from "./avisosDatos";

const claveFoto = (usuarioId: number) => `avisosEstados_${usuarioId}`;

// Lo que la app "conoce" de cada usuario: id del reporte -> estado
type Foto = Record<string, string>;
type Aviso = { titulo: string; cuerpo: string; ruta: string };

// Compara lo que devuelve la API con lo guardado la vez anterior y avisa lo nuevo.
// La primera vez solo guarda (no avisa de todo lo que ya existía).
export async function revisarCambios(s: DatosSesion) {
  if (!(await avisosActivos())) return;
  if ((await Notifications.getPermissionsAsync()).status !== "granted") return;

  let datos;
  try {
    datos = await datosDelRol(s);
  } catch {
    return; // sin conexión o sesión vencida: se intenta en la próxima revisión
  }

  const nueva: Foto = {};
  for (const r of datos.todos) nueva[`r${r.id}`] = r.estado;
  for (const r of datos.mios) nueva[`m${r.id}`] = r.estado;
  for (const r of datos.tareas) nueva[`t${r.id}`] = r.estado;

  const guardada = await AsyncStorage.getItem(claveFoto(s.usuarioId));
  await AsyncStorage.setItem(claveFoto(s.usuarioId), JSON.stringify(nueva));
  if (!guardada) return;
  const anterior: Foto = JSON.parse(guardada);

  const avisos: Aviso[] = [];
  for (const r of datos.todos) {
    if (!(`r${r.id}` in anterior)) {
      avisos.push({ titulo: "Nuevo reporte", cuerpo: `#${r.id} ${r.tipoProblema}`, ruta: `/reporte/${r.id}` });
    }
  }
  for (const r of datos.tareas) {
    if (!(`t${r.id}` in anterior)) {
      avisos.push({ titulo: "Nueva tarea asignada", cuerpo: `#${r.id} ${r.tipoProblema}`, ruta: `/tarea/${r.id}` });
    }
  }
  for (const r of datos.mios) {
    const antes = anterior[`m${r.id}`];
    if (antes && antes !== r.estado) {
      avisos.push({ titulo: "Tu reporte cambió de estado", cuerpo: `#${r.id} ${r.tipoProblema}: ${antes} → ${r.estado}`, ruta: `/reporte/${r.id}` });
    }
  }

  for (const a of avisos.slice(0, 5)) {
    await Notifications.scheduleNotificationAsync({
      content: { title: a.titulo, body: a.cuerpo, sound: "default", data: { ruta: a.ruta } },
      trigger: Platform.OS === "android" ? { channelId: CANAL } : null, // inmediata
    });
  }
}
