// Cuenta: datos de la sesión, avisos (notificaciones) y cerrar sesión.
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { avisarPermisoBloqueado } from "../components/Reutilizables";
import { useSesion } from "../context/SesionContext";
import { activarAvisos, avisosActivos, desactivarAvisos, revisarCambios } from "../services/notificaciones";

export function useCuenta() {
  const router = useRouter();
  const { sesion, cerrar } = useSesion();
  const [avisos, setAvisos] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    avisosActivos().then(setAvisos);
  }, []);

  async function cambiarAvisos() {
    setMensaje(null);
    if (avisos) {
      await desactivarAvisos();
      setAvisos(false);
      return;
    }
    const r = await activarAvisos();
    if (r === "granted") {
      setAvisos(true);
      if (sesion) revisarCambios(sesion).catch(() => {});
    } else if (r === "bloqueado") {
      avisarPermisoBloqueado("las notificaciones");
    } else {
      setMensaje("Sin permiso no se pueden mostrar avisos.");
    }
  }

  async function cerrarSesion() {
    await cerrar();
    router.replace("/login");
  }

  return { sesion, avisos, mensaje, cambiarAvisos, cerrarSesion, configurarApi: () => router.push("/cuenta-api") };
}
