// Configurar la dirección de la API (manual o la detectada automáticamente).
import { useEffect, useState } from "react";
import { getApiUrl, getApiUrlAutomatica, setApiUrl, usaUrlManual } from "../services/api";

export function useCuentaApi() {
  const [url, setUrl] = useState("");
  const [manual, setManual] = useState(false);
  const [ok, setOk] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const automatica = getApiUrlAutomatica();

  // getApiUrl lanza un Error si no hay ninguna dirección válida: el campo queda vacío
  async function cargar() {
    setUrl(await getApiUrl().catch(() => ""));
    setManual(await usaUrlManual());
  }

  useEffect(() => {
    void Promise.all([getApiUrl().catch(() => ""), usaUrlManual()]).then(([u, m]) => {
      setUrl(u);
      setManual(m);
    });
  }, []);

  // setApiUrl lanza un Error si la dirección no es válida: se muestra su mensaje
  async function cambiar(valor: string, mensajeOk: string) {
    setOk(null);
    setError(null);
    try {
      await setApiUrl(valor);
      await cargar();
      setOk(mensajeOk);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "No se pudo guardar la dirección.");
    }
  }

  return {
    url, setUrl, manual, ok, error, automatica,
    guardar: () => cambiar(url, "Dirección guardada."),
    usarAutomatica: () => cambiar("", "Se está utilizando la IP donde se inició la API automáticamente."),
  };
}
