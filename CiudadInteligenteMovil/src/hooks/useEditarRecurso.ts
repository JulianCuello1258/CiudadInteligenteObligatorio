// Hook del alta y edición de un recurso (recursoId 0 = nuevo). pantalla -> hook -> servicio
import { useState } from "react";
import { recursoApi } from "../services";
import { ApiError } from "../services/api";
import { RecursoDto } from "../types";
import { ErroresRecurso, recursoVacio, validarRecurso } from "../screens/Recursos/recursoEditarLogica";
import { useAlCambiar } from "./useAlCambiar";
import { useCarga } from "./useCarga";

export function useEditarRecurso(recursoId: number) {
  const esNuevo = recursoId === 0;
  const carga = useCarga<RecursoDto | null>(
    () => (esNuevo ? Promise.resolve(null) : recursoApi.getById(recursoId)),
    [recursoId, esNuevo],
  );
  const [recurso, setRecurso] = useState<RecursoDto>(recursoVacio);
  const [errores, setErrores] = useState<ErroresRecurso>({});
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);

  useAlCambiar(carga.datos, (d) => {
    if (d) setRecurso({ ...d, descripcion: d.descripcion ?? "" });
  });

  const cambiar = (campo: keyof RecursoDto) => (v: string | null) => setRecurso((r) => ({ ...r, [campo]: v ?? "" }));

  // Devuelve true si se guardó (la pantalla vuelve al listado)
  async function guardar(): Promise<boolean> {
    const e = validarRecurso(recurso);
    setErrores(e);
    if (Object.keys(e).length > 0) return false;
    setErrorGuardar(null);

    setGuardando(true);
    try {
      if (esNuevo) await recursoApi.crear(recurso);
      else await recursoApi.actualizar(recursoId, recurso);
      return true;
    } catch (e: unknown) {
      setErrorGuardar(e instanceof ApiError ? e.message : "No se pudo guardar el recurso. Intenta de nuevo.");
      return false;
    } finally {
      setGuardando(false);
    }
  }

  return { recurso, errores, cargando: carga.cargando, error: errorGuardar ?? carga.error, guardando, cambiar, guardar };
}
