// Efectos de entrar y salir: avisan al cliente HTTP, a las copias locales y a la cola de pendientes.
import { setToken } from "../services/api";
import { setUsuarioCopia } from "../services/copiaLocal";
import { setUsuarioCola } from "../services/cola";
import { quitarPush } from "../services/push";
import { borrarSesion, leerSesionGuardada } from "./sesionAlmacen";
import { DatosSesion, vigente } from "./sesionUtils";

export async function activarSesion(s: DatosSesion) {
  setToken(s.token);
  setUsuarioCopia(s.usuarioId);
  await setUsuarioCola(s.usuarioId);
}

export async function desactivarSesion() {
  await quitarPush(); // antes de borrar el token: la API necesita saber de quién es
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
  if (s) await borrarSesion();
  return null;
}
