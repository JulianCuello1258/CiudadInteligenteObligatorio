// Hook de la ficha de un empleado: sus datos y sus tareas (en curso e historial).
import { reparacionApi, usuarioApi } from "../services";
import { ApiError } from "../services/api";
import { useCarga } from "./useCarga";

export function useUsuario(usuarioId: number) {
  const { datos, cargando, error, recargar } = useCarga(
    async () => {
      const usuario = await usuarioApi.getById(usuarioId);
      // Separado para que, si falla, igual se vean los datos del empleado.
      // Se piden de una vez todas sus tareas (en curso e historial).
      try {
        const resultado = await reparacionApi.tareas(usuarioId, 1, 200);
        return { usuario, tareas: resultado.items, errorTareas: null as string | null };
      } catch (e: unknown) {
        const msg = e instanceof ApiError ? e.message : "No se pudieron cargar las tareas.";
        return { usuario, tareas: [], errorTareas: msg as string | null };
      }
    },
    [usuarioId],
    { alEnfocar: true },
  );

  return {
    usuario: datos?.usuario ?? null,
    tareas: datos?.tareas ?? [],
    errorTareas: datos?.errorTareas ?? null,
    cargando,
    error,
    recargar,
  };
}
