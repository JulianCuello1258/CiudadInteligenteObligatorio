// Engancha las notificaciones locales a la app (clase 11):
//  - revisa cambios al iniciar sesión, al volver a primer plano (AppState, como SIGMA_Integral)
//    y cada 60 segundos mientras la app está abierta;
//  - al tocar un aviso abre la pantalla de data.ruta (listener de respuesta + última respuesta
//    para cuando la app estaba cerrada), esperando a que el router esté listo.
import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import * as Notifications from "expo-notifications";
import { Href, router, useRootNavigationState } from "expo-router";
import { useSesion } from "../context/SesionContext";
import { avisosActivos, configurarCanal, revisarCambios } from "../services/notificaciones";
import { pushDisponible, registrarPush } from "../services/push";

const CADA_MS = 60 * 1000;

export function useAvisos() {
  const { sesion, estaLogueado } = useSesion();
  const navegacionLista = !!useRootNavigationState()?.key;
  const pendiente = useRef<string | null>(null);
  // Refs para que el listener (creado una sola vez) lea siempre los valores actuales
  const listo = useRef(false);
  listo.current = navegacionLista && estaLogueado;

  useEffect(() => {
    configurarCanal();
  }, []);

  // Con push reales (development build) la API avisa sola: solo hay que registrar el token
  useEffect(() => {
    if (!estaLogueado || !pushDisponible()) return;
    void avisosActivos().then((activos) => activos && registrarPush());
  }, [estaLogueado, sesion?.usuarioId]);

  // En Expo Go: revisión periódica mientras hay sesión, con avisos locales
  useEffect(() => {
    if (!estaLogueado || !sesion || pushDisponible()) return;
    // Un error al mostrar un aviso no tiene que cortar la app: se intenta en la próxima revisión
    const revisar = () => void revisarCambios(sesion).catch(() => {});
    revisar();
    const intervalo = setInterval(revisar, CADA_MS);
    const sub = AppState.addEventListener("change", (estado) => {
      if (estado === "active") revisar();
    });
    return () => {
      clearInterval(intervalo);
      sub.remove();
    };
    // Solo se reinicia al cambiar de usuario, no cada vez que se renueva el objeto sesion
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaLogueado, sesion?.usuarioId]);

  // Tocar un aviso abre el detalle
  useEffect(() => {
    const abrir = (r: Notifications.NotificationResponse | null) => {
      const ruta = r?.notification.request.content.data?.ruta;
      if (typeof ruta === "string") pendiente.current = ruta;
      Notifications.clearLastNotificationResponse(); // para no volver a abrirlo en el próximo inicio
    };
    abrir(Notifications.getLastNotificationResponse());
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      abrir(r);
      irAPendiente();
    });
    return () => sub.remove();
  }, []);

  function irAPendiente() {
    if (!pendiente.current || !listo.current) return;
    const ruta = pendiente.current;
    pendiente.current = null;
    // La ruta llega como texto en los datos de la notificación: se asume válida (se toma del propio payload)
    router.push(ruta as Href);
  }

  useEffect(irAPendiente, [navegacionLista, estaLogueado]);
}
