// Hook del alta y edición de una obra (obraId 0 = nueva). pantalla -> hook -> servicio
import { useState } from "react";
import { ApiError } from "../services/api";
import { obraApi } from "../services";
import { ObraDto } from "../types";
import { aFormulario, ErroresObra, obraVacia, validarObra } from "../screens/Obras/obraEditarLogica";
import { useAlCambiar } from "./useAlCambiar";
import { useCarga } from "./useCarga";

export function useEditarObra(obraId: number) {
  const esNueva = obraId === 0;
  const carga = useCarga<ObraDto | null>(
    () => (esNueva ? Promise.resolve(null) : obraApi.getById(obraId)),
    [obraId, esNueva],
  );
  const [obra, setObra] = useState<ObraDto>(obraVacia);
  const [errores, setErrores] = useState<ErroresObra>({});
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);

  useAlCambiar(carga.datos, (d) => {
    if (d) setObra(aFormulario(d));
  });

  const cambiar = (campo: keyof ObraDto) => (v: string | null) => setObra((o) => ({ ...o, [campo]: v ?? "" }));

  // Devuelve true si se guardó (la pantalla vuelve al listado)
  async function guardar(): Promise<boolean> {
    const e = validarObra(obra);
    setErrores(e);
    if (Object.keys(e).length > 0) return false;
    setErrorGuardar(null);
    // Las fechas son yyyy-MM-dd, así que se pueden comparar como texto
    if (obra.finEstimado < obra.fechaInicio) {
      setErrorGuardar("El fin estimado no puede ser anterior a la fecha de inicio.");
      return false;
    }

    setGuardando(true);
    try {
      if (esNueva) await obraApi.crear(obra);
      else await obraApi.actualizar(obraId, obra);
      return true;
    } catch (e: unknown) {
      setErrorGuardar(e instanceof ApiError ? e.message : "No se pudo guardar la obra. Intenta de nuevo.");
      return false;
    } finally {
      setGuardando(false);
    }
  }

  return { obra, errores, cargando: carga.cargando, error: errorGuardar ?? carga.error, guardando, cambiar, guardar };
}
