// Hook de la ficha de una obra: datos, historial (auditoría) y vincular reportes.
// pantalla -> hook -> servicio
import { useState } from "react";
import { auditoriaApi, obraApi } from "../services";
import { ApiError } from "../services/api";
import { ObraDto, RegistroAuditoriaReadDto } from "../types";
import { numeroDeReporte, ordenarHistorial } from "../screens/Obras/obraDetalleLogica";
import { useCarga } from "./useCarga";

type DatosObra = { obra: ObraDto; historial: RegistroAuditoriaReadDto[]; errorHistorial: string | null };

// Si falla, la ficha de la obra igual se muestra
async function cargarHistorial(obraId: number): Promise<Omit<DatosObra, "obra">> {
  try {
    const pagina = await auditoriaApi.buscar(1, 100, "Obra", obraId);
    return { historial: pagina.items, errorHistorial: null };
  } catch {
    return { historial: [], errorHistorial: "No se pudo cargar el historial." };
  }
}

export function useObra(obraId: number) {
  const carga = useCarga<DatosObra>(
    async () => ({ obra: await obraApi.getById(obraId), ...(await cargarHistorial(obraId)) }),
    [obraId],
    { alEnfocar: true },
  );
  const [reporteAVincular, setReporteAVincular] = useState("");
  const [vinculando, setVinculando] = useState(false);
  const [errorVincular, setErrorVincular] = useState<string | null>(null);

  async function vincular() {
    setErrorVincular(null);
    const numero = numeroDeReporte(reporteAVincular);
    if (numero <= 0) {
      setErrorVincular("Ingresa un número de reporte válido.");
      return;
    }

    setVinculando(true);
    try {
      await obraApi.vincularReporte(obraId, numero);
      setReporteAVincular("");
      await carga.recargar();
    } catch (e: unknown) {
      setErrorVincular(e instanceof ApiError ? e.message : "No se pudo vincular el reporte.");
    } finally {
      setVinculando(false);
    }
  }

  return {
    ...carga,
    historialOrdenado: ordenarHistorial(carga.datos?.historial ?? []),
    reporteAVincular,
    setReporteAVincular,
    vinculando,
    errorVincular,
    vincular,
  };
}
