// Detalle de un reporte: la ficha, el principal, los duplicados y (para el administrador) las categorías.
import { useRef } from "react";
import { useSesion } from "../context/SesionContext";
import { sinVerificar } from "../components/detalle/GestionAdmin";
import { reporteApi } from "../services";
import { ApiError } from "../services/api";
import { Categoria, ReporteReadDto } from "../types";
import { relacionConReporte } from "../screens/Reportes/detalleReporte.logica";
import { useCarga } from "./useCarga";

type Ficha = { reporte: ReporteReadDto; principal: ReporteReadDto | null; duplicados: ReporteReadDto[]; categorias: Categoria[] };

export function useDetalleReporte(id: number) {
  const { sesion, tieneRol } = useSesion();
  const esAdministrador = tieneRol("Administrador");
  const categoriasCargadas = useRef<Categoria[] | null>(null);

  // Principal, duplicados y categorías. Si algo falla, la ficha igual se muestra.
  async function relacionados(r: ReporteReadDto) {
    let principal: ReporteReadDto | null = null;
    const duplicados: ReporteReadDto[] = [];
    try {
      if (r.reportePrincipalId != null) principal = await reporteApi.getById(r.reportePrincipalId);
      for (const dupId of r.duplicados) duplicados.push(await reporteApi.getById(dupId));
    } catch {
      // se muestra lo que se pudo traer
    }
    if (esAdministrador && sinVerificar(r) && !categoriasCargadas.current) {
      try {
        categoriasCargadas.current = await reporteApi.categorias();
      } catch {
        // sin categorías el formulario de verificación queda vacío
      }
    }
    return { principal, duplicados };
  }

  // Se recarga cada vez que la pantalla vuelve a estar visible (por ejemplo, al volver de Asignar)
  const { datos, cargando, error, recargar, setDatos } = useCarga<Ficha>(
    async () => {
      try {
        const reporte = await reporteApi.getById(id);
        return { reporte, ...(await relacionados(reporte)), categorias: categoriasCargadas.current ?? [] };
      } catch (e: unknown) {
        if (e instanceof ApiError && e.codigo === 404) throw new ApiError(404, "No se encontró el reporte.");
        if (e instanceof ApiError && e.codigo === 403) throw new ApiError(403, "No tienes permiso para ver este reporte.");
        throw e;
      }
    },
    [id],
    { alEnfocar: true },
  );

  // Recarga sin mostrar "Cargando..." (por ejemplo, al verificar una foto)
  async function refrescar() {
    try {
      const reporte = await reporteApi.getById(id);
      setDatos((d) => (d ? { ...d, reporte } : d));
    } catch {
      // Si falla, queda lo que ya se veía
    }
  }

  const reporte = datos?.reporte ?? null;
  const relacion = relacionConReporte(reporte, sesion?.usuarioId, esAdministrador, tieneRol("Empleado"));
  return { ...relacion, reporte, principal: datos?.principal ?? null, duplicados: datos?.duplicados ?? [], categorias: datos?.categorias ?? [], cargando, error, cargar: recargar, refrescar };
}
