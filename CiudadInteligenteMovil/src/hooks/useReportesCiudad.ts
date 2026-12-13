// Listado público de reportes con filtros, orden y paginación.
import { useState } from "react";
import { reporteApi } from "../services";
import { Categoria, FiltroReportes } from "../types";
import { errorDeFechas, filtroInicial } from "../screens/Reportes/reportesCiudad.logica";
import { useCarga } from "./useCarga";

export function useReportesCiudad() {
  const [filtro, setFiltro] = useState<FiltroReportes>(filtroInicial);
  // Último filtro con el que se buscó (se recarga con él al volver a la pestaña)
  const [aplicado, setAplicado] = useState<FiltroReportes>(filtroInicial);
  const [errorFiltro, setErrorFiltro] = useState<string | null>(null);
  // Los textos de las fechas se editan libremente y se validan al buscar
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const carga = useCarga(() => reporteApi.buscar(aplicado), [aplicado], { alEnfocar: true });
  // Sin categorías el filtro igual funciona (solo queda "Todas")
  const cats = useCarga<Categoria[]>(() => reporteApi.categorias().catch(() => []), []);

  function cambiar(cambios: Partial<FiltroReportes>) {
    setFiltro((f) => ({ ...f, ...cambios }));
  }

  function buscar() {
    const error = errorDeFechas(desde, hasta);
    setErrorFiltro(error);
    if (error) return;
    // Al cambiar los filtros se vuelve a la primera página
    const nuevo = { ...filtro, fechaDesde: desde.trim() || null, fechaHasta: hasta.trim() || null, pagina: 1 };
    setFiltro(nuevo);
    setAplicado(nuevo);
  }

  function limpiarFiltros() {
    setErrorFiltro(null);
    setDesde("");
    setHasta("");
    setFiltro(filtroInicial);
    setAplicado({ ...filtroInicial });
  }

  function cambiarPagina(pagina: number) {
    setFiltro((f) => ({ ...f, pagina }));
    setAplicado((a) => ({ ...a, pagina }));
  }

  return {
    filtro, cambiar, desde, setDesde, hasta, setHasta, errorFiltro, buscar, limpiarFiltros, cambiarPagina,
    categorias: cats.datos ?? [],
    busqueda: carga.datos, cargando: carga.cargando, error: carga.error, recargar: carga.recargar,
  };
}
