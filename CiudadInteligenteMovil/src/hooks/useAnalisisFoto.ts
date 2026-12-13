// Análisis de una foto con la IA para completar el formulario de Nuevo Reporte.
// Arquitectura de IA en Apps Móviles (lámina 13): la sugerencia se muestra con las opciones
// Aceptar o Editar; no se pisa lo que escribió el usuario hasta que la acepta.
import { Dispatch, SetStateAction, useState } from "react";
import { FotoElegida } from "../components/reportes/FotoParaIA";
import { reporteApi } from "../services";
import { aplicarSugerencia, fotoParaGuardar, fotoValidaParaIA } from "../screens/Reportes/nuevoReporte.logica";
import { ReporteCreateDto, SugerenciaReporteDto } from "../types";

export function useAnalisisFoto(setReporte: Dispatch<SetStateAction<ReporteCreateDto>>) {
  // La foto que se mandó a la IA: también se guarda en el reporte
  const [fotoIA, setFotoIA] = useState<FotoElegida | null>(null);
  const [errorIA, setErrorIA] = useState<string | null>(null);
  const [analizando, setAnalizando] = useState(false);
  const [sugerencia, setSugerencia] = useState<SugerenciaReporteDto | null>(null);
  const [sugerenciaAplicada, setSugerenciaAplicada] = useState(false);

  async function analizarFoto(foto: FotoElegida) {
    setAnalizando(true);
    setSugerencia(null);
    setSugerenciaAplicada(false);
    setErrorIA(null);
    setFotoIA(fotoParaGuardar(foto));
    try {
      if (!fotoValidaParaIA(foto)) throw new Error("Foto no válida para la IA");
      setSugerencia(await reporteApi.analizarImagen(foto));
    } catch {
      // Si falla la IA, el formulario sigue funcionando a mano
      setErrorIA("No pudimos leer la foto (tiene que pesar hasta 2 MB y ser JPG, PNG o WEBP). Completa el formulario a mano.");
    } finally {
      setAnalizando(false);
    }
  }

  function aceptarSugerencia() {
    if (!sugerencia) return;
    setReporte((r) => aplicarSugerencia(r, sugerencia));
    setSugerencia(null);
    setSugerenciaAplicada(true);
  }

  return {
    fotoIA, errorIA, analizando, sugerencia, sugerenciaAplicada, analizarFoto, aceptarSugerencia,
    descartarSugerencia: () => setSugerencia(null),
  };
}
