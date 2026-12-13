// Buscar el reporte principal y vincular el reporte actual como su duplicado (no se borra).
import { useState } from "react";
import { reporteApi } from "../services";
import { ApiError } from "../services/apiError";
import { ReporteReadDto } from "../types";
import { Rechazado } from "../constants/catalogos";
import { mensajeDe } from "../utils/errores";
import { useAccion } from "./useAccion";

export function useMarcarDuplicado(reporteId: number, onListo: () => Promise<void>) {
  const [buscadoId, setBuscadoId] = useState("");
  const [elegido, setElegido] = useState<ReporteReadDto | null>(null);
  const [buscando, setBuscando] = useState(false);
  const { guardando, error, setError, ejecutar } = useAccion();

  async function buscar() {
    setError(null);
    setElegido(null);
    const id = parseInt(buscadoId, 10);
    if (!Number.isFinite(id) || id <= 0) {
      setError("Ingresa el número del reporte principal.");
      return;
    }
    if (id === reporteId) {
      setError("Un reporte no puede ser duplicado de sí mismo.");
      return;
    }
    setBuscando(true);
    try {
      const encontrado = await reporteApi.getById(id);
      if (encontrado.reportePrincipalId != null || encontrado.estado === Rechazado) {
        setError(`El reporte #${encontrado.id} es un duplicado o está rechazado, y no puede ser principal.`);
        return;
      }
      setElegido(encontrado);
    } catch (e: unknown) {
      setError(e instanceof ApiError && e.codigo === 404 ? "No existe un reporte con ese número." : mensajeDe(e));
    } finally {
      setBuscando(false);
    }
  }

  async function vincular() {
    if (!elegido) return;
    await ejecutar(async () => {
      await reporteApi.marcarDuplicado(reporteId, { reportePrincipalId: elegido.id });
      setElegido(null);
      setBuscadoId("");
      await onListo();
    });
  }

  return { buscadoId, setBuscadoId, elegido, buscando, guardando, error, buscar, vincular };
}
