// Análisis de una foto con la IA para completar el formulario de Nuevo Reporte.
import { Dispatch, SetStateAction, useState } from "react";
import { FotoElegida } from "../components/reportes/FotoParaIA";
import { reporteApi } from "../services";
import { fotoParaGuardar, fotoValidaParaIA } from "../screens/Reportes/nuevoReporte.logica";
import { ReporteCreateDto } from "../types";

export function useAnalisisFoto(setReporte: Dispatch<SetStateAction<ReporteCreateDto>>) {
  // La foto que se mandó a la IA: también se guarda en el reporte
  const [fotoIA, setFotoIA] = useState<FotoElegida | null>(null);
  const [errorIA, setErrorIA] = useState<string | null>(null);
  const [analizando, setAnalizando] = useState(false);
  const [sugerenciaAplicada, setSugerenciaAplicada] = useState(false);

  async function analizarFoto(foto: FotoElegida) {
    setAnalizando(true);
    setSugerenciaAplicada(false);
    setErrorIA(null);
    setFotoIA(fotoParaGuardar(foto));
    try {
      if (!fotoValidaParaIA(foto)) throw new Error("Foto no válida para la IA");
      const sugerencia = await reporteApi.analizarImagen(foto);
      if (sugerencia) {
        setReporte((r) => {
          const nuevo = { ...r };
          if (sugerencia.categoriaId != null) {
            nuevo.categoriaId = sugerencia.categoriaId;
            nuevo.tipoProblemaId = 0; // carga los tipos de esa categoría
          }
          if (sugerencia.tipoProblemaId != null) nuevo.tipoProblemaId = sugerencia.tipoProblemaId;
          if (sugerencia.descripcion && sugerencia.descripcion.trim()) nuevo.descripcion = sugerencia.descripcion;
          return nuevo;
        });
        setSugerenciaAplicada(true);
      }
    } catch {
      // Si falla la IA, el formulario sigue funcionando a mano
      setErrorIA("No pudimos leer la foto (tiene que pesar hasta 2 MB y ser JPG, PNG o WEBP). Completa el formulario a mano.");
    } finally {
      setAnalizando(false);
    }
  }

  return { fotoIA, errorIA, analizando, sugerenciaAplicada, analizarFoto };
}
