// Hook del listado de recursos: filtro por estado y dar de baja. pantalla -> hook -> servicio
// Dar de baja = pasar a "Inactivo". El recurso no se borra.
import { useRef, useState } from "react";
import { recursoApi } from "../services";
import { ApiError } from "../services/api";
import { RecursoDto } from "../types";
import { useCarga } from "./useCarga";

export function useRecursos() {
  const [estado, setEstado] = useState<string | null>(null);
  // Filtro aplicado con "Filtrar" (el que se usa al volver a la pantalla)
  const filtro = useRef<string | null>(null);
  const [errorBaja, setErrorBaja] = useState<string | null>(null);
  const carga = useCarga<RecursoDto[]>(() => recursoApi.getAll(filtro.current), [], { alEnfocar: true });

  function filtrar() {
    filtro.current = estado;
    void carga.recargar();
  }

  async function darDeBaja(recurso: RecursoDto) {
    setErrorBaja(null);
    try {
      await recursoApi.actualizar(recurso.id, { ...recurso, estado: "Inactivo" });
      await carga.recargar();
    } catch (e: unknown) {
      setErrorBaja(e instanceof ApiError ? e.message : "No se pudo dar de baja el recurso.");
      // Si la API rechazó el cambio se recarga la lista (si no hubo conexión, no)
      if (!(e instanceof ApiError) || e.codigo !== 0) await carga.recargar();
    }
  }

  return { ...carga, recursos: carga.datos ?? [], estado, setEstado, filtrar, errorBaja, darDeBaja };
}
