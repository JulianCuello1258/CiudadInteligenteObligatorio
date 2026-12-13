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
