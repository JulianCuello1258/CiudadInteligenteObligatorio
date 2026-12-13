// Guarda quién está logueado (equivalente a SesionUsuario.cs de la web).
// En la web se guardaba en el sessionStorage del navegador; en el celular se guarda en
// expo-secure-store (almacenamiento cifrado), como en SIGMA_Integral (clase 14).
// Se comparte con toda la app con un Context (patrón de SigmaContext, clase 05).
import React, { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { router } from "expo-router";
import { setAlVencerSesion, setToken } from "../services/api";
import { setUsuarioCopia } from "../services/copiaLocal";
import { setUsuarioCola } from "../services/cola";
import { quitarPush } from "../services/push";
import { LoginRespuesta } from "../types";

const CLAVE = "sesion";

export type DatosSesion = {
  token: string;
  nombre: string;
  rol: string;
  usuarioId: number;
  expiraUtc: string;
};

type SesionContextType = {
  sesion: DatosSesion | null;
  listo: boolean; // true cuando ya se intentó restaurar la sesión guardada
  estaLogueado: boolean;
  tieneRol: (...roles: string[]) => boolean;
  iniciar: (respuesta: LoginRespuesta) => Promise<void>;
  cerrar: () => Promise<void>;
};

const SesionContext = createContext<SesionContextType | null>(null);

// El token JWT tiene 3 partes separadas por puntos: encabezado.datos.firma
// En "datos" (base64url) viene el claim "sub" con el Id del usuario
function leerUsuarioId(token: string): number {
  try {
    const partes = token.split(".");
    if (partes.length < 2) return 0;
    let datos = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    while (datos.length % 4) datos += "=";
    const json = JSON.parse(atob(datos));
    const id = Number(json.sub);
    return Number.isFinite(id) ? id : 0;
  } catch {
    return 0;
  }
}

function vigente(s: DatosSesion | null) {
  return !!s && !!s.token && new Date(s.expiraUtc).getTime() > Date.now();
}

export function SesionProvider({ children }: { children: React.ReactNode }) {
  const [sesion, setSesion] = useState<DatosSesion | null>(null);
  const [listo, setListo] = useState(false);

  // Al abrir la app recupera la sesión guardada (si Aún no venció)
  useEffect(() => {
    (async () => {
      try {
        const guardada = await SecureStore.getItemAsync(CLAVE);
        const s: DatosSesion | null = guardada ? JSON.parse(guardada) : null;
        if (vigente(s)) {
          setToken(s!.token);
          setUsuarioCopia(s!.usuarioId);
          await setUsuarioCola(s!.usuarioId);
          setSesion(s);
        } else if (s) {
          await SecureStore.deleteItemAsync(CLAVE);
        }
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
    setToken(s.token);
    setUsuarioCopia(s.usuarioId);
    await setUsuarioCola(s.usuarioId);
    setSesion(s);
    try {
      await SecureStore.setItemAsync(CLAVE, JSON.stringify(s));
    } catch {
      // Si no se pudo guardar, la sesión igual sigue en memoria
    }
  }

  async function cerrar() {
    await quitarPush(); // antes de borrar el token: la API necesita saber de quién es
    setToken(null);
    // Las copias y los pendientes quedan guardados en el celular para cuando el mismo usuario vuelva a entrar
    setUsuarioCopia(null);
    await setUsuarioCola(null);
    setSesion(null);
    try {
      await SecureStore.deleteItemAsync(CLAVE);
    } catch {}
  }

  const estaLogueado = vigente(sesion);
  const tieneRol = (...roles: string[]) => estaLogueado && !!sesion && roles.includes(sesion.rol);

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

// Pantalla principal de cada rol (igual que el login de la web)
export function inicioDelRol(rol: string) {
  switch (rol) {
    case "Administrador":
      return "/gestion" as const;
    case "Empleado":
      return "/tareas" as const;
    default:
      return "/mis-reportes" as const;
  }
}
