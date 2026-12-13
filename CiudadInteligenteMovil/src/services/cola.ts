// Cola de cambios pendientes (modo sin conexión, clase 07: SIGMA_Opcion_1_Express_PostgreSQL_AsyncStorage).
// Si al crear un reporte, un avance o un informe no hay conexión con la API, el cambio se guarda en una
// cola persistente de AsyncStorage. Al volver la conexión (NetInfo) o con "Sincronizar ahora", la cola se
// procesa en orden contra la API, con los mismos endpoints de siempre (no hace falta un endpoint /sync).
// La cola es por usuario: se envía con el token de quien la creó.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ApiError, FotoLocal } from "./api";
import { reparacionApi, reporteApi } from "./index";
import { AvanceCreateDto, ReporteCreateDto } from "../types";
import { nuevoUuid } from "../utils/uuid";

export type Pendiente =
  | {
      id: string;
      tipo: "reporte";
      creado: string;
      dto: ReporteCreateDto;
      fotos: FotoLocal[]; // fotos que aún falta subir
      fotosSubidas?: number; // para la clave de idempotencia de cada foto
      reporteId: number | null; // se completa cuando la API ya creó el reporte
      error?: string | null;
    }
  | {
      id: string;
      tipo: "avance";
      creado: string;
      reporteId: number;
      dto: AvanceCreateDto;
      fotos: FotoLocal[];
      error?: string | null;
    };

export type EstadoCola = { pendientes: Pendiente[]; sincronizando: boolean; mensaje: string | null };

let usuario: number | null = null;
let estado: EstadoCola = { pendientes: [], sincronizando: false, mensaje: null };
const oyentes = new Set<(e: EstadoCola) => void>();

const clave = () => `cola:${usuario}`;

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

async function leerCola(): Promise<Pendiente[]> {
  if (usuario == null) return [];
  try {
    const texto = await AsyncStorage.getItem(clave());
    return texto ? JSON.parse(texto) : [];
  } catch {
    return [];
  }
}

async function guardarCola(cola: Pendiente[]) {
  if (usuario == null) return;
  await AsyncStorage.setItem(clave(), JSON.stringify(cola));
  publicar({ pendientes: cola });
}

// Lo llama el contexto de sesión al entrar (Id del usuario) y al salir (null)
export async function setUsuarioCola(id: number | null) {
  usuario = id;
  publicar({ pendientes: await leerCola(), mensaje: null });
}

// El id de cada pendiente es también su clave de idempotencia (X-Idempotency-Key):
// si un envío llegó a la API pero se perdió la respuesta, el reintento no crea un duplicado.
// Quien intentó enviarlo con conexión pasa la misma clave que ya usó.
export const claveFoto = (clave: string, n: number) => `${clave}-foto-${n}`;

export async function encolarReporte(
  dto: ReporteCreateDto,
  fotos: FotoLocal[],
  reporteId: number | null = null,
  clave = nuevoUuid(),
  fotosSubidas = 0,
) {
  const cola = await leerCola();
  cola.push({ id: clave, tipo: "reporte", creado: new Date().toISOString(), dto, fotos, reporteId, fotosSubidas });
  await guardarCola(cola);
}

export async function encolarAvance(reporteId: number, dto: AvanceCreateDto, fotos: FotoLocal[], clave = nuevoUuid()) {
  const cola = await leerCola();
  cola.push({ id: clave, tipo: "avance", creado: new Date().toISOString(), reporteId, dto, fotos });
  await guardarCola(cola);
}

// Guarda el avance de un pendiente (por ejemplo, el reporte ya se creó y faltan fotos)
async function actualizar(item: Pendiente) {
  await guardarCola((await leerCola()).map((p) => (p.id === item.id ? item : p)));
}

export async function descartar(id: string) {
  await guardarCola((await leerCola()).filter((p) => p.id !== id));
}

// Manda un pendiente a la API. Si se corta a mitad, lo ya hecho queda guardado y no se repite.
async function enviar(item: Pendiente) {
  if (item.tipo === "reporte") {
    if (item.reporteId == null) {
      const nuevo = await reporteApi.crear(item.dto, item.id);
      item.reporteId = nuevo.id;
      await actualizar(item);
    }
    // Las fotos se suben de a una, igual que al crear el reporte con conexión
    while (item.fotos.length > 0) {
      const n = item.fotosSubidas ?? 0;
      await reporteApi.subirFotos(item.reporteId, [item.fotos[0]], claveFoto(item.id, n));
      item.fotos = item.fotos.slice(1);
      item.fotosSubidas = n + 1;
      await actualizar(item);
    }
  } else {
    await reparacionApi.agregarAvance(item.reporteId, item.dto, item.fotos, item.id);
  }
}

// Procesa la cola en orden (como synchronize() del ejemplo de la clase 07)
export async function sincronizar(): Promise<string> {
  if (estado.sincronizando) return "Ya se están enviando los cambios.";
  const cola = await leerCola();
  if (cola.length === 0) return "No hay cambios pendientes.";

  publicar({ sincronizando: true, mensaje: null });
  let enviados = 0;
  let mensaje: string | null = null;
  try {
    for (const item of cola) {
      try {
        item.error = null;
        await enviar(item);
        await descartar(item.id);
        enviados++;
      } catch (e) {
        if (e instanceof ApiError && (e.codigo === 0 || e.codigo === 401)) {
          // Sin conexión o sesión vencida: se corta y lo que falta queda en la cola para reintentar
          mensaje =
            e.codigo === 0
              ? `${enviados} enviado(s). Sigue sin conexión con la API: el resto queda guardado para reintentar.`
              : `${enviados} enviado(s). La sesión venció: el resto se envía cuando vuelvas a entrar.`;
          break;
        }
        // La API lo rechazó (por ejemplo, el reporte ya está cerrado): queda con el error para revisarlo
        item.error = e instanceof ApiError ? e.message : "No se pudo enviar.";
        await actualizar(item);
      }
    }
  } finally {
    const quedan = await leerCola();
    const conError = quedan.filter((p) => p.error).length;
    mensaje ??= conError
      ? `${enviados} enviado(s). La API rechazó ${conError}: revisa el motivo en Cuenta.`
      : `${enviados} cambio(s) enviado(s).`;
    publicar({ sincronizando: false, mensaje, pendientes: quedan });
  }
  return mensaje;
}

// Texto corto para mostrar un pendiente
export function describir(p: Pendiente) {
  if (p.tipo === "reporte") {
    return p.reporteId != null
      ? `Reporte N° ${p.reporteId}: faltan subir ${p.fotos.length} foto(s)`
      : `Reporte nuevo: ${p.dto.descripcion.slice(0, 60)}`;
  }
  return `${p.dto.tipo === "Informe" ? "Informe de jornada" : "Avance"} del reporte #${p.reporteId}`;
}
