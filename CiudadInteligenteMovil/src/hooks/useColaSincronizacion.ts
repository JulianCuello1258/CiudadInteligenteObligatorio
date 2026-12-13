// Cola de cambios pendientes (modo sin conexión): estado, sincronizar y descartar.
import { agotado, describir, descartar, MAX_INTENTOS, reintentar, sincronizar } from "../services/cola";
import { useCola, useConexion } from "./useConexion";

export function useColaSincronizacion() {
  const conectado = useConexion();
  const { pendientes, sincronizando, mensaje, ultimaSincronizacion } = useCola();
  return {
    conectado,
    pendientes,
    sincronizando,
    mensaje,
    ultimaSincronizacion,
    agotado,
    maxIntentos: MAX_INTENTOS,
    describir,
    reintentar: (id: string) => reintentar(id),
    sincronizar: () => void sincronizar(),
    descartar: (id: string) => descartar(id),
  };
}
