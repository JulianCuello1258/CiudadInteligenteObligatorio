// Envío del reporte: crea, sube las fotos de a una y, sin conexión, lo deja en la cola del celular.
import { useState } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { FotoElegida } from "../components/reportes/FotoParaIA";
import { reporteApi } from "../services";
import { ApiError, FotoLocal } from "../services/api";
import { claveFoto, encolarReporte } from "../services/cola";
import { ReporteCreateDto } from "../types";
import { nuevoUuid } from "../utils/uuid";
import { fotosParaSubir, mensajeError, validar } from "../screens/Reportes/nuevoReporte.logica";

type Datos = {
  reporte: ReporteCreateDto;
  fotos: FotoLocal[];
  fotoIA: FotoElegida | null;
  setMensaje: (m: string | null) => void;
  onCreado: () => void;
};

export function useEnviarReporte({ reporte, fotos, fotoIA, setMensaje, onCreado }: Datos) {
  const router = useRouter();
  const [guardando, setGuardando] = useState(false);
  // Los mensajes de validación aparecen después del primer intento de enviar (como el EditForm)
  const [intentoEnviar, setIntentoEnviar] = useState(false);

  async function guardarReporte() {
    if (guardando) return;
    setIntentoEnviar(true);
    if (Object.keys(validar(reporte)).length > 0) return;

    setGuardando(true);
    setMensaje(null);
    let idCreado: number | null = null;
    let subidas = 0;
    // Clave de idempotencia: la misma se usa si después se reintenta desde la cola sin conexión
    const clave = nuevoUuid();
    let fotosASubir = fotosParaSubir(fotos, fotoIA);

    try {
      const nuevo = await reporteApi.crear(reporte, clave);
      idCreado = nuevo.id;

      while (fotosASubir.length > 0) {
        await reporteApi.subirFotos(nuevo.id, [fotosASubir[0]], claveFoto(clave, subidas));
        fotosASubir = fotosASubir.slice(1);
        subidas++;
      }

      router.push(`/reporte/${idCreado}`);
      onCreado();
    } catch (e: unknown) {
      // Sin conexión con la API: el reporte (o las fotos que faltan) queda en la cola del celular
      // y se envía solo cuando vuelve la conexión (modo sin conexión, clase 07)
      if (e instanceof ApiError && e.codigo === 0) {
        try {
          await encolarReporte(reporte, fotosASubir, idCreado, clave, subidas);
        } catch {
          setMensaje("No hay conexión con la API y no se pudo guardar en el celular. Prueba de nuevo.");
          setGuardando(false);
          return;
        }
        Alert.alert(
          "Guardado sin conexión",
          idCreado != null
            ? `El reporte se creó (N° ${idCreado}). Las fotos que faltan quedaron guardadas en el celular y se suben cuando vuelva la conexión.`
            : "No hay conexión con la API. El reporte quedó guardado en el celular y se envía solo cuando vuelva la conexión.",
        );
        router.push("/mis-reportes");
        onCreado();
        return;
      }
      setMensaje(mensajeError(idCreado, e instanceof ApiError ? e.message : null));
      setGuardando(false);
    }
  }

  return { guardando, intentoEnviar, guardarReporte };
}
