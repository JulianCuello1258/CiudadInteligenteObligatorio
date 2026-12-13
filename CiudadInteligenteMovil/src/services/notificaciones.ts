// Avisos de la app (clase 11).
// - En un development build: notificaciones PUSH reales que manda la API (ver push.ts).
// - En Expo Go (no tiene push remotas desde SDK 53): notificaciones LOCALES (ejemplo 01-notificacion-local);
//   la app revisa la API cuando está abierta (como la sincronización de SIGMA_Integral: al volver
// a primer plano y cada cierto tiempo) y avisa con una notificación local cuando algo cambió:
//  - Ciudadano/Empleado: uno de sus reportes cambió de estado.
//  - Empleado: le asignaron una tarea nueva.
//  - Administrador: entró un reporte nuevo.
// Al tocar el aviso se abre el detalle (data.ruta); esa pantalla vuelve a consultar la API.
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { reparacionApi, reporteApi } from "./index";
import { ReporteReadDto } from "../types";
import type { DatosSesion } from "../context/SesionContext";
import { quitarPush, registrarPush } from "./push";

const CANAL = "reportes";
const CLAVE_ACTIVOS = "avisosActivos";
const claveFoto = (usuarioId: number) => `avisosEstados_${usuarioId}`;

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

// Lo que la app "conoce" de cada usuario: id del reporte -> estado
type Foto = Record<string, string>;
type Aviso = { titulo: string; cuerpo: string; ruta: string };

async function datosDelRol(s: DatosSesion) {
  const lista = async (f: Promise<{ items: ReporteReadDto[] }>) => (await f).items;
  const pedir = (extra: object) =>
    reporteApi.buscar({ pagina: 1, tamanio: 50, ordenarPor: "fecha", descendente: true, ...extra });

  if (s.rol === "Administrador") return { todos: await lista(pedir({})), tareas: [] as ReporteReadDto[], mios: [] as ReporteReadDto[] };
  const mios = await lista(pedir({ autorId: s.usuarioId }));
  const tareas = s.rol === "Empleado" ? await lista(reparacionApi.tareas(s.usuarioId, 1, 50)) : [];
  return { todos: [] as ReporteReadDto[], tareas, mios };
}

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
