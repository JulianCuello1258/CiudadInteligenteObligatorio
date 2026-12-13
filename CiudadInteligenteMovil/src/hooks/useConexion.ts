// Estado de la conexión y de la cola de pendientes (modo sin conexión, clase 07).
import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";
import { escucharCopia } from "../services/copiaLocal";
import { EstadoCola, escucharCola, sincronizar } from "../services/cola";
import { useSesion } from "../context/SesionContext";

// true si el celular está conectado a una red (Wi-Fi o datos).
// Solo se mira isConnected: la API está en la red local y puede responder aunque esa red no tenga
// internet (isInternetReachable consulta un sitio de internet, como en el ejemplo de la clase 07).
export function useConexion() {
  const [conectado, setConectado] = useState(true);
  useEffect(() => NetInfo.addEventListener((s) => setConectado(s.isConnected !== false)), []);
  return conectado;
}

// Fecha de la copia local que se está mostrando (null si los datos vienen de la API)
export function useFechaCopia() {
  const [fecha, setFecha] = useState<string | null>(null);
  useEffect(() => escucharCopia(setFecha), []);
  return fecha;
}

export function useCola() {
  const [estado, setEstado] = useState<EstadoCola>({
    pendientes: [],
    sincronizando: false,
    mensaje: null,
    ultimaSincronizacion: null,
  });
  useEffect(() => escucharCola(setEstado), []);
  return estado;
}

// Envía la cola sola al iniciar sesión y cada vez que vuelve la conexión
// (en el ejemplo de la clase 07 era solo con el botón; acá además se hace automático)
export function useSincronizacionAutomatica() {
  const { estaLogueado, sesion } = useSesion();
  const conectado = useConexion();
  useEffect(() => {
    if (estaLogueado && conectado) void sincronizar();
  }, [estaLogueado, conectado, sesion?.usuarioId]);
}
