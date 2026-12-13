// Marca una foto del reporte como verificada (administrador).
import { useState } from "react";
import { reporteApi } from "../services";
import { FotoDto } from "../types";
import { mensajeDe } from "../utils/errores";

export function useVerificarFoto(reporteId: number, onVerificada?: () => void) {
  const [verificando, setVerificando] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function verificar(foto: FotoDto) {
    setError(null);
    setVerificando(foto.id);
    try {
      await reporteApi.verificarFoto(reporteId, foto.id);
      foto.verificada = true;
      onVerificada?.();
    } catch (e: unknown) {
      setError(mensajeDe(e));
    } finally {
      setVerificando(null);
    }
  }

  return { verificando, error, verificar };
}
