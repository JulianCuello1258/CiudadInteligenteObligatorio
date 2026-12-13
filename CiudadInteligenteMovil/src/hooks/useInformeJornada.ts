// Informe de jornada: pantalla -> hook -> servicio. Si no hay conexión con la API, el informe queda
// en la cola del celular (modo sin conexión, clase 07) con la misma clave de idempotencia.
import { useState } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { nuevoUuid } from "../utils/uuid";
import { reparacionApi, reporteApi } from "../services";
import { FotoLocal } from "../services/api";
import { encolarAvance } from "../services/cola";
import { AvanceCreateDto } from "../types";
import { useSesion } from "../context/SesionContext";
import { confirmar } from "../components";
import { avanceVacio, ErroresAvance, hayErrores, validarAvance } from "../components/empleado/validacion";
import { errorDeInforme, prepararInforme, ResultadoCarga } from "../screens/Empleado/informeLogica";
import { sinConexion, textoError } from "../screens/Empleado/tareaLogica";
import { useAlCambiar } from "./useAlCambiar";
import { useCarga } from "./useCarga";

export function useInformeJornada(id: number, reemplaza: number | null) {
  const router = useRouter();
  const { sesion } = useSesion();
  const usuarioId = sesion?.usuarioId ?? 0;
  const [informe, setInforme] = useState<AvanceCreateDto>(avanceVacio("Informe"));
  const [errores, setErrores] = useState<ErroresAvance>({});
  const [fotos, setFotos] = useState<FotoLocal[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const carga = useCarga<ResultadoCarga>(
    async () => prepararInforme(await reporteApi.getById(id), usuarioId, reemplaza),
    [id, reemplaza, usuarioId],
  );
  const parche = carga.datos?.parche;
  useAlCambiar(parche, (p) => {
    if (p) setInforme((i) => ({ ...i, ...p }));
  });

  // Vuelve a la tarea (en la pila normalmente es la pantalla anterior)
  function volverATarea() {
    if (router.canGoBack()) router.back();
    else router.replace(`/tarea/${id}`);
  }

  // "Cancelar" no descarta lo escrito sin preguntar (Mobile UX/UI: confirmar las acciones destructivas)
  async function cancelar() {
    const escrito = Object.entries(informe).some(([campo, v]) => campo !== "tipo" && typeof v === "string" && v.trim() !== "");
    if ((escrito || fotos.length > 0) && !(await confirmar("Vas a perder lo que escribiste en el informe. ¿Salir igual?", "Salir"))) return;
    volverATarea();
  }

  async function pedirConfirmacion() {
    const e = validarAvance(informe);
    setErrores(e);
    if (hayErrores(e)) return;
    setError(null);
    const problema = errorDeInforme(informe, fotos);
    if (problema) {
      setError(problema);
      return;
    }
    const aviso = "Revisa que todo esté bien: una vez enviado no se puede borrar, solo corregir con una versión nueva.";
    if (await confirmar(aviso, "Sí, enviar informe")) await enviar();
  }

  async function enviar() {
    setEnviando(true);
    setError(null);
    const clave = nuevoUuid();
    try {
      await reparacionApi.agregarAvance(id, { ...informe, tipo: "Informe" }, fotos, clave);
      volverATarea();
    } catch (e: unknown) {
      if (sinConexion(e)) {
        try {
          await encolarAvance(id, { ...informe, tipo: "Informe" }, fotos, clave);
        } catch {
          setError("No hay conexión con la API y no se pudo guardar en el celular. Prueba de nuevo.");
          return;
        }
        Alert.alert("Guardado sin conexión", "El informe quedó guardado en el celular y se envía solo cuando vuelva la conexión.");
        volverATarea();
        return;
      }
      setError(`No se pudo enviar el informe: ${textoError(e)}`);
    } finally {
      setEnviando(false);
    }
  }

  const set = (campo: keyof AvanceCreateDto) => (t: string) => setInforme({ ...informe, [campo]: t });
  const errorCarga = carga.datos?.errorCarga ?? carga.error;

  return { informe, set, errores, fotos, setFotos, enviando, error, cargando: carga.cargando, errorCarga, volverATarea, cancelar, pedirConfirmacion };
}
