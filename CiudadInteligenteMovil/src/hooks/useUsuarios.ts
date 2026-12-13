// Hook de la lista de usuarios: carga con filtro por rol y activar/desactivar.
import { useRef, useState } from "react";
import { usuarioApi } from "../services";
import { ApiError } from "../services/api";
import { UsuarioReadDto } from "../types";
import { confirmar } from "../components/Reutilizables";
import { dtoCambioActivo, mensajeCambioActivo } from "../screens/Usuarios/usuariosUtils";
import { useCarga } from "./useCarga";

export function useUsuarios() {
  const [rol, setRol] = useState<string | null>(null);
  // Filtro aplicado con "Filtrar" (el que se usa al volver a la pantalla)
  const filtro = useRef<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const { datos, cargando, error, recargar } = useCarga(() => usuarioApi.getAll(filtro.current), [], { alEnfocar: true });

  const recargarTodo = async () => {
    setErrorAccion(null);
    await recargar();
  };

  function filtrar() {
    filtro.current = rol;
    void recargarTodo();
  }

  // Los usuarios no se borran: se desactivan (se conserva la historia)
  async function cambiarActivo(u: UsuarioReadDto) {
    if (!(await confirmar(mensajeCambioActivo(u), "Sí, confirmar"))) return;
    setErrorAccion(null);
    try {
      await usuarioApi.actualizar(u.id, dtoCambioActivo(u));
      await recargar();
    } catch (e: unknown) {
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo actualizar el usuario.");
    }
  }

  return { usuarios: datos ?? [], rol, setRol, cargando, error: errorAccion ?? error, recargar: recargarTodo, filtrar, cambiarActivo };
}
