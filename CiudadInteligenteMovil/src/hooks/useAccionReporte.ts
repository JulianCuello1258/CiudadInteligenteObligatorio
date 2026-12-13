// Acciones de gestión sobre un reporte (rechazar, responder, verificar, solucionar...).
// Cada una llama a la API, ejecuta `alExito` (por ej. limpiar el formulario) y recarga con `onListo`.
import { reporteApi } from "../services";
import { FotoLocal } from "../services/api";
import { ConfirmacionSolucionDto, SolucionDto, VerificacionDto } from "../types";
import { Rechazado } from "../constants/catalogos";
import { useAccion } from "./useAccion";

type Listo = (() => void | Promise<void>) | undefined;

export function useAccionReporte(reporteId: number, onListo?: Listo) {
  const { guardando, error, setError, ejecutar } = useAccion();

  // Corre la llamada, después `alExito` y por último la recarga
  const accion = (llamada: () => Promise<unknown>, alExito?: () => void) =>
    ejecutar(async () => {
      await llamada();
      alExito?.();
      await onListo?.();
    });

  return {
    guardando,
    error,
    setError,
    rechazar: (motivo: string, alExito?: () => void) =>
      accion(() => reporteApi.cambiarEstado(reporteId, { estado: Rechazado, motivo }), alExito),
    responder: (mensaje: string, alExito?: () => void) => accion(() => reporteApi.responder(reporteId, { mensaje }), alExito),
    verificar: (dto: VerificacionDto) => accion(() => reporteApi.verificar(reporteId, dto)),
    confirmarSolucion: (dto: ConfirmacionSolucionDto, alExito?: () => void) =>
      accion(() => reporteApi.confirmarSolucion(reporteId, dto), alExito),
    marcarSolucionado: (dto: SolucionDto, fotos: FotoLocal[], alExito?: () => void) =>
      accion(() => reporteApi.marcarSolucionado(reporteId, dto, fotos), alExito),
  };
}
