// Efectos de entrar y salir: avisan al cliente HTTP, a las copias locales y a la cola de pendientes.
import { setToken } from "../services/api";
import { setUsuarioCopia } from "../services/copiaLocal";
import { setUsuarioCola } from "../services/cola";
import { desactivarAvisos } from "../services/avisosConfig";
import { borrarSesion, leerSesionGuardada } from "./sesionAlmacen";
import { DatosSesion, vigente } from "./sesionLogica";

export async function activarSesion(s: DatosSesion) {
  setToken(s.token);
  setUsuarioCopia(s.usuarioId);
  await setUsuarioCola(s.usuarioId);
}

export async function desactivarSesion() {
  // Antes de borrar el token (la API necesita saber de quién es el token push). Además se apagan los
  // avisos: si entra otra persona en el mismo celular, decide ella si los activa (permiso en contexto).
  await desactivarAvisos();
  setToken(null);
  // Las copias y los pendientes quedan guardados en el celular para cuando el mismo usuario vuelva a entrar
  setUsuarioCopia(null);
  await setUsuarioCola(null);
}

// Recupera la sesión guardada si aún no venció (si venció, la borra)
export async function restaurarSesion(): Promise<DatosSesion | null> {
  const s = await leerSesionGuardada();
  if (vigente(s)) {
    await activarSesion(s!);
    return s;
  }
  if (s) {
    // La sesión venció con la app cerrada: este celular deja de recibir los avisos de ese usuario
    // (la API acepta la baja del token de push sin sesión)
    await desactivarAvisos();
    await borrarSesion();
  }
  return null;
}
