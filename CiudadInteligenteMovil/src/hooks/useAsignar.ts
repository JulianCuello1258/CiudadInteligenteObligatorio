// Hook de la asignación de empleados (con líder) y recursos a un reporte.
import { useState } from "react";
import { useRouter } from "expo-router";
import { recursoApi, reparacionApi, reporteApi, usuarioApi } from "../services";
import { ApiError } from "../services/api";
import { confirmar } from "../components/Reutilizables";
import {
  activosOrdenados, alternar, liderTras, mensajeConfirmacion, puedeAsignar, validarAsignacion,
} from "../screens/Gestion/asignacion";
import { useAlCambiar } from "./useAlCambiar";
import { useCarga } from "./useCarga";

export function useAsignar(id: number) {
  const router = useRouter();
  const [seleccionEmpleados, setSeleccionEmpleados] = useState<number[]>([]);
  const [seleccionRecursos, setSeleccionRecursos] = useState<number[]>([]);
  const [liderId, setLiderId] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { datos, cargando, error: errorCarga, recargar } = useCarga(
    async () => {
      const reporte = await reporteApi.getById(id);
      const empleados = activosOrdenados(await usuarioApi.getAll("Empleado"));
      const recursos = await recursoApi.getAll("Disponible");
      return { reporte, empleados, recursos };
    },
    [id],
  );
  const reporte = datos?.reporte ?? null;

  useAlCambiar(reporte, (r) => {
    if (!r || r.empleados.length === 0) return;
    const elegidos = r.empleados.map((e) => e.empleadoId);
    setSeleccionEmpleados(elegidos);
    setLiderId(r.empleados.find((e) => e.esLider)?.empleadoId ?? elegidos[0]);
  });

  const empleados = datos?.empleados ?? [];
  const irAlReporte = () => (router.canGoBack() ? router.back() : router.replace(`/reporte/${id}`));

  function cambiarEmpleado(empleadoId: number, marcado: boolean) {
    const nueva = alternar(seleccionEmpleados, empleadoId, marcado);
    setSeleccionEmpleados(nueva);
    setLiderId(liderTras(nueva, liderId));
  }

  const cambiarRecurso = (recursoId: number, marcado: boolean) => setSeleccionRecursos((actual) => alternar(actual, recursoId, marcado));

  async function guardar() {
    setGuardando(true);
    try {
      await reparacionApi.asignar(id, { empleadoIds: seleccionEmpleados, liderId, recursoIds: seleccionRecursos });
      irAlReporte();
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : "No se pudo asignar el reporte.");
    } finally {
      setGuardando(false);
    }
  }

  async function pedirConfirmacion() {
    setError(null);
    const msg = validarAsignacion(seleccionEmpleados, liderId);
    if (msg) {
      setError(msg);
      return;
    }
    const texto = mensajeConfirmacion(empleados, liderId, seleccionEmpleados.length, seleccionRecursos.length);
    if (await confirmar(texto, "Sí, asignar")) await guardar();
  }

  return {
    reporte, empleados, recursos: datos?.recursos ?? [], seleccionEmpleados, seleccionRecursos, liderId, setLiderId,
    cargando, guardando, errorCarga, error, puedeAsignar: puedeAsignar(reporte),
    recargar, cambiarEmpleado, cambiarRecurso, pedirConfirmacion, irAlReporte,
  };
}
