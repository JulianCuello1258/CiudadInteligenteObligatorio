import { FotoLocal } from "./api";
import { AvanceCreateDto, ReporteCreateDto } from "../types";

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
      intentos?: number; // envíos rechazados por la API (attempts de la clase 07)
    }
  | {
      id: string;
      tipo: "avance";
      creado: string;
      reporteId: number;
      dto: AvanceCreateDto;
      fotos: FotoLocal[];
      error?: string | null;
      intentos?: number; // envíos rechazados por la API (attempts de la clase 07)
    };

export type EstadoCola = {
  pendientes: Pendiente[];
  sincronizando: boolean;
  mensaje: string | null;
  ultimaSincronizacion: string | null; // LAST_SYNC_KEY de la clase 07
};

// Tras este número de rechazos se deja de reintentar solo ("reintentar con límite de intentos", clase 07)
export const MAX_INTENTOS = 5;

export const agotado = (p: Pendiente) => (p.intentos ?? 0) >= MAX_INTENTOS;
