// Hook de la gestión de reportes: filtros, búsqueda paginada y categorías.
import { useEffect, useRef, useState } from "react";
import { reporteApi } from "../services";
import { aFiltroApi, Filtro, filtroInicial, paginaVacia, validarFiltro } from "../screens/Gestion/filtroGestion";
import { useCarga } from "./useCarga";

export function useGestion() {
  const [filtro, setFiltro] = useState<Filtro>(filtroInicial);
  const filtroRef = useRef(filtro);
  filtroRef.current = filtro;
  const [errorFiltro, setErrorFiltro] = useState<string | null>(null);
  const { datos, cargando, error, recargar } = useCarga(() => reporteApi.buscar(aFiltroApi(filtroRef.current)), [], { alEnfocar: true });
  const categorias = useCarga(() => reporteApi.categorias().catch(() => []), []).datos ?? [];

  // Cambia el filtro y, si se pide, vuelve a buscar con el filtro nuevo
  function cambiar(cambios: Partial<Filtro>, buscarYa = false) {
    const nuevo = { ...filtroRef.current, ...cambios };
    filtroRef.current = nuevo;
    setFiltro(nuevo);
    if (buscarYa) void recargar();
  }

  function buscar() {
    const msg = validarFiltro(filtro);
    setErrorFiltro(msg);
    // Al cambiar los filtros se vuelve a la primera página
    if (!msg) cambiar({ pagina: 1 }, true);
  }

  function limpiarFiltros() {
    setErrorFiltro(null);
    cambiar({ ...filtroInicial }, true);
  }

  return {
    filtro, categorias, busqueda: datos ?? paginaVacia, cargando, error, errorFiltro,
    recargar, cambiar, buscar, limpiarFiltros,
    filtrarEstado: (estado: string | null) => cambiar({ estado, pagina: 1 }, true),
  };
}
