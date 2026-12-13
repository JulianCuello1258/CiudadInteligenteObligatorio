// Inicio: qué accesos se muestran según el rol.
import { useRouter } from "expo-router";
import { useSesion } from "../context/SesionContext";

export function useInicio() {
  const router = useRouter();
  const { tieneRol } = useSesion();
  return {
    puedeReportar: tieneRol("Ciudadano", "Empleado"),
    nuevoReporte: () => router.push("/nuevo-reporte"),
    misReportes: () => router.push("/mis-reportes"),
    reportesCiudad: () => router.push("/reportes"),
  };
}
