// Mis reportes: los del usuario logueado (filtro autorId de la API), paginados.
import { useEffect, useRef, useState } from "react";
import { useSesion } from "../context/SesionContext";
import { reporteApi } from "../services";
import { ApiError } from "../services/api";
import { useCarga } from "./useCarga";
import { useCola } from "./useConexion";

export function useMisReportes() {
  const { sesion } = useSesion();
  const usuarioId = sesion?.usuarioId ?? 0;
  const [pagina, setPagina] = useState(1);

  // Se recarga cada vez que se entra a la pestaña (por ejemplo, después de crear un reporte)
  const carga = useCarga(
    async () => {
      if (usuarioId === 0) throw new ApiError(0, "No se pudo identificar tu usuario. Cierra sesión y vuelve a entrar.");
      // El filtro autorId ya existe en la API
      return reporteApi.buscar({ autorId: usuarioId, pagina, tamanio: 10, ordenarPor: "fecha", descendente: true });
    },
    [usuarioId, pagina],
    { alEnfocar: true },
  );

  // Cuando termina de enviarse la cola, se recarga para que aparezcan los reportes recién enviados
  const { sincronizando } = useCola();
  const estabaSincronizando = useRef(false);
  const { recargar } = carga;
  useEffect(() => {
    if (estabaSincronizando.current && !sincronizando) void recargar();
    estabaSincronizando.current = sincronizando;
  }, [sincronizando, recargar]);

  return { busqueda: carga.datos, cargando: carga.cargando, error: carga.error, recargar, cambiarPagina: setPagina };
}
