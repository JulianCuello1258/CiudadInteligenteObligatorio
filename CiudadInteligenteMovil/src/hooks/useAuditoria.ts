// Hook del listado de auditoría: búsqueda por entidad y paginado. pantalla -> hook -> servicio
import { useRef, useState } from "react";
import { auditoriaApi } from "../services";
import { PaginaAuditoria } from "../types";
import { useCarga } from "./useCarga";

export const TamanioPagina = 20;

type Busqueda = { pagina: number; cosa: string | null };

export function useAuditoria() {
  const [cosa, setCosa] = useState<string | null>(null);
  // Búsqueda aplicada con "Buscar" o al cambiar de página (la que usa el reintento)
  const busqueda = useRef<Busqueda>({ pagina: 1, cosa: null });
  const carga = useCarga<PaginaAuditoria>(() => auditoriaApi.buscar(busqueda.current.pagina, TamanioPagina, busqueda.current.cosa), []);

  function buscar(numeroPagina: number) {
    busqueda.current = { pagina: numeroPagina, cosa };
    void carga.recargar();
  }

  return { ...carga, items: carga.datos?.items ?? [], cosa, setCosa, buscar };
}
