// Alta de pendientes en la cola. El id de cada pendiente es también su clave de idempotencia.
import { FotoLocal } from "./api";
import { AvanceCreateDto, ReporteCreateDto } from "../types";
import { nuevoUuid } from "../utils/uuid";
import { guardarCola, leerCola } from "./colaAlmacen";
import { guardarFotos } from "./colaArchivos";
import { Pendiente } from "./colaTipos";

export async function encolarReporte(
  dto: ReporteCreateDto,
  fotos: FotoLocal[],
  reporteId: number | null = null,
  clave = nuevoUuid(),
  fotosSubidas = 0,
) {
  const cola = await leerCola();
  cola.push({ id: clave, tipo: "reporte", creado: new Date().toISOString(), dto, fotos: guardarFotos(fotos), reporteId, fotosSubidas });
  await guardarCola(cola);
}

export async function encolarAvance(reporteId: number, dto: AvanceCreateDto, fotos: FotoLocal[], clave = nuevoUuid()) {
  const cola = await leerCola();
  cola.push({ id: clave, tipo: "avance", creado: new Date().toISOString(), reporteId, dto, fotos: guardarFotos(fotos) });
  await guardarCola(cola);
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
