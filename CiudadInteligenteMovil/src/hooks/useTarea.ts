// Detalle de una tarea del empleado: pantalla -> hook -> servicio.
import { ComponentRef, RefObject, useState } from "react";
import { ScrollView } from "react-native";
import { reporteApi } from "../services";
import { ApiError } from "../services/api";
import { useSesion } from "../context/SesionContext";
import { EnProceso } from "../constants/catalogos";
import { confirmar } from "../components/Reutilizables";
import { ReporteReadDto } from "../types";
import { useCarga } from "./useCarga";
import { useAvanceTarea } from "./useAvanceTarea";
import { ordenarAvances, permisosEnTarea, puedeCorregirInforme, textoError } from "../screens/Empleado/tareaUtils";

// scroll lo crea la pantalla (es de su ScrollView): así lo que devuelve el hook no contiene refs
export function useTarea(id: number, scroll: RefObject<ComponentRef<typeof ScrollView> | null>) {
  const { sesion } = useSesion();
  const usuarioId = sesion?.usuarioId ?? 0;
  const [trabajando, setTrabajando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [mensajeOk, setMensajeOk] = useState(false);

  // Se recarga cada vez que se vuelve a la pantalla (por ejemplo, después de cargar un informe)
  const { datos: reporte, cargando, error, recargar } = useCarga<ReporteReadDto>(
    async () => {
      try {
        return await reporteApi.getById(id);
      } catch (e) {
        if (e instanceof ApiError && e.codigo === 404) throw new ApiError(404, "No se encontró la tarea.");
        throw e;
      }
    },
    [id],
    { alEnfocar: true },
  );
  const { estaAsignado, esLider, enCurso } = permisosEnTarea(reporte, usuarioId);

  function mostrarMensaje(texto: string, ok: boolean) {
    setMensaje(texto);
    setMensajeOk(ok);
    scroll.current?.scrollTo({ y: 0, animated: true });
  }

  const formAvance = useAvanceTarea({ id, recargar, mostrarMensaje, setTrabajando, limpiarMensaje: () => setMensaje(null) });

  // Reportado -> En proceso. No se puede sin al menos un empleado asignado.
  async function iniciarTrabajo() {
    if (!(await confirmar("¿Iniciar el trabajo? El reporte pasa a En proceso.", "Sí, iniciar"))) return;
    setMensaje(null);
    if (!reporte || reporte.empleados.length === 0) {
      mostrarMensaje("El reporte no tiene empleados asignados.", false);
      return;
    }
    setTrabajando(true);
    try {
      await reporteApi.cambiarEstado(id, { estado: EnProceso, motivo: "Se inició el trabajo" });
      mostrarMensaje("Trabajo iniciado.", true);
      await recargar();
    } catch (e: unknown) {
      mostrarMensaje(textoError(e), false);
    } finally {
      setTrabajando(false);
    }
  }

  async function solucionado() {
    mostrarMensaje("El reporte quedó como Solucionado. Ahora el ciudadano confirma si quedó bien.", true);
    await recargar();
  }

  return {
    ...formAvance,
    reporte, cargando, error, recargar, trabajando, mensaje, mensajeOk,
    estaAsignado, esLider, enCurso, iniciarTrabajo, solucionado,
    avances: ordenarAvances(reporte),
    puedeCorregir: (item: Parameters<typeof puedeCorregirInforme>[0]) => puedeCorregirInforme(item, usuarioId, estaAsignado, enCurso),
  };
}
