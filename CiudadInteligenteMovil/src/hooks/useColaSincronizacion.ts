// Cola de cambios pendientes (modo sin conexión): estado, sincronizar y descartar.
import { describir, descartar, sincronizar } from "../services/cola";
import { useCola, useConexion } from "./useConexion";

export function useColaSincronizacion() {
  const conectado = useConexion();
  const { pendientes, sincronizando, mensaje } = useCola();
  return {
    conectado,
    pendientes,
    sincronizando,
    mensaje,
    describir,
    sincronizar: () => void sincronizar(),
    descartar: (id: string) => descartar(id),
  };
}
