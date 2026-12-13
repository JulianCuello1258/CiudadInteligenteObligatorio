// Estado del formulario de Nuevo Reporte: pantalla -> hook -> servicio.
import { useEffect, useState } from "react";
import { reporteApi } from "../services";
import { FotoLocal } from "../services/api";
import { Categoria, ReporteCreateDto } from "../types";
import { aplicarUbicacion, reporteVacio, validar } from "../screens/Reportes/nuevoReporte.logica";
import { useAnalisisFoto } from "./useAnalisisFoto";
import { useEnviarReporte } from "./useEnviarReporte";

export function useNuevoReporte(onCreado: () => void) {
  const [reporte, setReporte] = useState<ReporteCreateDto>(reporteVacio);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [fotos, setFotos] = useState<FotoLocal[]>([]);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const ia = useAnalisisFoto(setReporte);
  const envio = useEnviarReporte({ reporte, fotos, fotoIA: ia.fotoIA, setMensaje, onCreado });

  useEffect(() => {
    reporteApi
      .categorias()
      .then(setCategorias)
      .catch(() => setMensaje("No se pudieron cargar las categorías."));
  }, []);

  const errores = envio.intentoEnviar ? validar(reporte) : {};
  const categoriaSeleccionada = categorias.find((c) => c.id === reporte.categoriaId) ?? null;

  function cambiar(cambios: Partial<ReporteCreateDto>) {
    setReporte((r) => ({ ...r, ...cambios }));
  }

  return {
    reporte, categorias, categoriaSeleccionada, fotos, setFotos, mensaje, errores, cambiar,
    // Al cambiar la categoría se cargan sus tipos y se borra el tipo elegido
    cambiarCategoria: (id: number) => cambiar({ categoriaId: id, tipoProblemaId: 0 }),
    ubicacionElegida: (lat: number, lng: number, dir: string) => cambiar(aplicarUbicacion(lat, lng, dir)),
    ...ia,
    guardando: envio.guardando,
    guardarReporte: envio.guardarReporte,
  };
}
