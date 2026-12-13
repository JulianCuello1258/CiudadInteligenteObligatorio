// Hook de estadísticas: indicadores con filtro de fechas (Desde / Hasta). pantalla -> hook -> servicio
import { useRef, useState } from "react";
import { estadisticaApi } from "../services";
import { EstadisticasDto } from "../types";
import { fechaOVacio } from "../components/admin/gestion/comunes";
import { errorRango } from "../screens/Admin/estadisticasLogica";
import { useCarga } from "./useCarga";

export function useEstadisticas() {
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [errorFechas, setErrorFechas] = useState<string | null>(null);
  // Rango aplicado con "Actualizar" (y el de la carga inicial, sin fechas)
  const rango = useRef({ desde: null as string | null, hasta: null as string | null });
  const carga = useCarga<EstadisticasDto>(() => estadisticaApi.obtener(rango.current.desde, rango.current.hasta), []);

  function actualizar() {
    setErrorFechas(null);
    const error = errorRango(desde, hasta);
    if (error) {
      setErrorFechas(error);
      return;
    }
    rango.current = { desde: fechaOVacio(desde), hasta: fechaOVacio(hasta) };
    void carga.recargar();
  }

  return { ...carga, error: errorFechas ?? carga.error, desde, setDesde, hasta, setHasta, actualizar };
}
