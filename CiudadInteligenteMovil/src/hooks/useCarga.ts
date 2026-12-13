// Hook genérico para cargar datos de la API: pantalla -> hook -> servicio.
// Devuelve { datos, cargando, error, recargar, setDatos } (patrón `return { tasks, loading, error, reload }`).
// Con alEnfocar vuelve a cargar cada vez que la pantalla recupera el foco (por ejemplo al volver de otra).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { ApiError } from "../services/api";

export function useCarga<T>(cargar: () => Promise<T>, deps: unknown[], opciones?: { alEnfocar?: boolean }) {
  const [datos, setDatos] = useState<T | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cargarRef = useRef(cargar);
  useLayoutEffect(() => {
    cargarRef.current = cargar; // se actualiza antes de los efectos, así siempre usa la última función
  });
  const pedido = useRef(0); // solo cuenta la respuesta del último pedido
  const montado = useRef(true);

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  // Los deps los define quien llama (cuándo hay que volver a cargar), por eso no son un array literal
  const recargar = useCallback(async () => {
    const mio = ++pedido.current;
    setCargando(true);
    setError(null);
    try {
      const resultado = await cargarRef.current();
      if (montado.current && mio === pedido.current) setDatos(resultado);
    } catch (e) {
      if (montado.current && mio === pedido.current) {
        setError(e instanceof ApiError ? e.message : "No se pudo cargar la información. Intenta de nuevo.");
      }
    } finally {
      if (montado.current && mio === pedido.current) setCargando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/use-memo
  }, deps);

  const alEnfocar = !!opciones?.alEnfocar;

  useEffect(() => {
    if (!alEnfocar) void recargar();
  }, [alEnfocar, recargar]);

  useFocusEffect(
    useCallback(() => {
      if (alEnfocar) void recargar();
    }, [alEnfocar, recargar]),
  );

  return { datos, cargando, error, recargar, setDatos };
}
