// Procesa la cola contra la API.
import NetInfo from "@react-native-community/netinfo";
import { ApiError } from "./api";
import { actualizar, descartar, getEstadoCola, leerCola, marcarSincronizado, publicarCola } from "./colaAlmacen";
import { agotado } from "./colaTipos";
import { enviar } from "./colaEnvio";

// Procesa la cola en orden (como synchronize() del ejemplo de la clase 07)
export async function sincronizar(): Promise<string> {
  if (getEstadoCola().sincronizando) return "Ya se están enviando los cambios.";
  const cola = await leerCola();
  if (cola.length === 0) return "No hay cambios pendientes.";

  // Como sync() de la clase 07 (Opción 1): antes de enviar se consulta la red con NetInfo.fetch()
  const red = await NetInfo.fetch();
  if (red.isConnected === false) {
    const sinRed = "Sin conexión: los cambios siguen guardados y se envían cuando vuelva la red.";
    publicarCola({ mensaje: sinRed });
    return sinRed;
  }

  publicarCola({ sincronizando: true, mensaje: null });
  let enviados = 0;
  let mensaje: string | null = null;
  try {
    for (const item of cola.filter((p) => !agotado(p))) {
      try {
        item.error = null;
        await enviar(item);
        await descartar(item.id);
        enviados++;
      } catch (e) {
        if (e instanceof ApiError && (e.codigo === 0 || e.codigo === 401)) {
          // Sin conexión o sesión vencida: se corta y lo que falta queda en la cola para reintentar
          mensaje =
            e.codigo === 0
              ? `${enviados} enviado(s). Sigue sin conexión con la API: el resto queda guardado para reintentar.`
              : `${enviados} enviado(s). La sesión venció: el resto se envía cuando vuelvas a entrar.`;
          break;
        }
        // La API lo rechazó (por ejemplo, el reporte ya está cerrado): queda con el error para revisarlo
        item.error = e instanceof ApiError ? e.message : "No se pudo enviar.";
        item.intentos = (item.intentos ?? 0) + 1;
        await actualizar(item);
      }
    }
    if (!mensaje) await marcarSincronizado();
  } finally {
    const quedan = await leerCola();
    const conError = quedan.filter((p) => p.error).length;
    mensaje ??= conError
      ? `${enviados} enviado(s). La API rechazó ${conError}: revisa el motivo en Cuenta.`
      : `${enviados} cambio(s) enviado(s).`;
    publicarCola({ sincronizando: false, mensaje, pendientes: quedan });
  }
  return mensaje;
}
