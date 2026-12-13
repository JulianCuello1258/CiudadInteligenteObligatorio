// Lista de tareas del empleado (Mis Tareas): pantalla -> hook -> servicio.
import { useState } from "react";
import { reparacionApi } from "../services";
import { ApiError } from "../services/api";
import { useSesion } from "../context/SesionContext";
import { useCarga } from "./useCarga";

export function useTareas() {
  const { sesion } = useSesion();
  const usuarioId = sesion?.usuarioId ?? 0;
  const [pagina, setPagina] = useState(1);
  const [estadoFiltro, setEstadoFiltro] = useState<string | null>(null);

  // Se recarga al entrar a la pestaña y cada vez que cambia la página o el filtro
  const { datos: tareas, cargando, error, recargar } = useCarga(
    async () => {
      if (usuarioId === 0) throw new ApiError(0, "No se pudo identificar tu usuario. Cierra sesión y vuelve a entrar.");
      return reparacionApi.tareas(usuarioId, pagina, 10, estadoFiltro);
    },
    [usuarioId, pagina, estadoFiltro],
    { alEnfocar: true },
  );

  function filtrarEstado(estado: string | null) {
    setEstadoFiltro(estado);
    setPagina(1);
  }

  return { tareas, usuarioId, pagina, setPagina, estadoFiltro, filtrarEstado, cargando, error, recargar };
}
