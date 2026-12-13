// Ejecuta una acción asíncrona de un formulario con su estado de "guardando" y de error.
import { useState } from "react";
import { mensajeDe } from "../utils/errores";

export function useAccion() {
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Devuelve true si la acción terminó bien; si falla deja el mensaje en `error`
  async function ejecutar(accion: () => Promise<void>): Promise<boolean> {
    setGuardando(true);
    try {
      await accion();
      return true;
    } catch (e: unknown) {
      setError(mensajeDe(e));
      return false;
    } finally {
      setGuardando(false);
    }
  }

  return { guardando, error, setError, ejecutar };
}
