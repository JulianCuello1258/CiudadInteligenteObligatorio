// Guarda quién está logueado (equivalente a SesionUsuario.cs de la web).
// En la web se guardaba en el sessionStorage del navegador; en el celular se guarda en
// expo-secure-store (almacenamiento cifrado), como en SIGMA_Integral (clase 14).
// Se comparte con toda la app con un Context (patrón de SigmaContext, clase 05).
import React, { createContext, useContext, useEffect, useState } from "react";
import { router } from "expo-router";
import { setAlVencerSesion } from "../services/api";
import { LoginRespuesta, Rol } from "../types";
import { borrarSesion, guardarSesion } from "./sesionAlmacen";
import { activarSesion, desactivarSesion, restaurarSesion } from "./sesionEfectos";
import { DatosSesion, leerUsuarioId, vigente } from "./sesionLogica";

export type { DatosSesion } from "./sesionLogica";
export { inicioDelRol } from "./sesionLogica";

type SesionContextType = {
  sesion: DatosSesion | null;
  listo: boolean; // true cuando ya se intentó restaurar la sesión guardada
  estaLogueado: boolean;
  tieneRol: (...roles: Rol[]) => boolean;
  iniciar: (respuesta: LoginRespuesta) => Promise<void>;
  cerrar: () => Promise<void>;
};

const SesionContext = createContext<SesionContextType | null>(null);

export function SesionProvider({ children }: { children: React.ReactNode }) {
  const [sesion, setSesion] = useState<DatosSesion | null>(null);
  const [listo, setListo] = useState(false);

  // Al abrir la app recupera la sesión guardada (si Aún no venció)
  useEffect(() => {
    (async () => {
      try {
        const s = await restaurarSesion();
        if (s) setSesion(s);
      } catch {
        // Datos viejos o corruptos: se sigue sin sesión
      } finally {
        setListo(true);
      }
    })();
  }, []);

  // Si la API dice 401 con la sesión abierta, se cierra la sesión y se vuelve al login
  useEffect(() => {
    setAlVencerSesion(() => {
      cerrar().then(() => router.replace("/login"));
    });
    return () => setAlVencerSesion(null);
  }, []);

  async function iniciar(r: LoginRespuesta) {
    const s: DatosSesion = {
      token: r.accessToken,
      nombre: r.nombre,
      rol: r.rol,
      usuarioId: leerUsuarioId(r.accessToken),
      // El token de la API dura 60 minutos
      expiraUtc: r.expiresAtUtc || new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    };
    await activarSesion(s);
    setSesion(s);
    try {
      await guardarSesion(s);
    } catch {
      // Si no se pudo guardar, la sesión igual sigue en memoria
    }
  }

  async function cerrar() {
    await desactivarSesion();
    setSesion(null);
    try {
      await borrarSesion();
    } catch {
      // Si SecureStore falla al borrar, la sesión igual quedó cerrada en memoria
    }
  }

  const estaLogueado = vigente(sesion);
  const tieneRol = (...roles: Rol[]) => estaLogueado && !!sesion && roles.some((r) => r === sesion.rol);

  return (
    <SesionContext.Provider value={{ sesion, listo, estaLogueado, tieneRol, iniciar, cerrar }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const ctx = useContext(SesionContext);
  if (!ctx) throw new Error("useSesion debe usarse dentro de SesionProvider");
  return ctx;
}
