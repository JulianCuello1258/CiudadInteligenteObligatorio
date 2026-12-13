// Hook del alta y edición de un usuario: carga, validación y guardado.
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { usuarioApi } from "../services";
import { ApiError } from "../services/api";
import { UsuarioCreateDto, UsuarioUpdateDto } from "../types";
import { ErroresUsuario, validarEdicion, validarNuevo } from "../screens/Usuarios/validacionesUsuario";
import { useCarga } from "./useCarga";

export function useEditarUsuario(usuarioId: number) {
  const router = useRouter();
  const esNuevo = usuarioId === 0;
  const [nuevo, setNuevo] = useState<UsuarioCreateDto>({ nombre: "", email: "", password: "", rol: "Empleado", area: "", cargo: "" });
  const [edicion, setEdicion] = useState<UsuarioUpdateDto>({ nombre: "", rol: "", area: "", cargo: "", activo: true });
  const [email, setEmail] = useState("");
  const [errores, setErrores] = useState<ErroresUsuario>({});
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);

  const { datos: usuario, cargando, error: errorCarga } = useCarga(
    async () => (esNuevo ? null : usuarioApi.getById(usuarioId)),
    [usuarioId, esNuevo],
  );

  useEffect(() => {
    if (!usuario) return;
    setEmail(usuario.email);
    setEdicion({ nombre: usuario.nombre, rol: usuario.rol, area: usuario.area ?? "", cargo: usuario.cargo ?? "", activo: usuario.activo });
  }, [usuario]);

  const setN = (campo: keyof UsuarioCreateDto) => (v: string | null) => setNuevo((u) => ({ ...u, [campo]: v ?? "" }));
  const setE = (campo: "nombre" | "rol" | "area" | "cargo") => (v: string | null) => setEdicion((u) => ({ ...u, [campo]: v ?? "" }));
  const setActivo = (activo: boolean) => setEdicion((u) => ({ ...u, activo }));
  const volver = () => router.dismissTo("/admin/usuarios");

  async function guardar(v: ErroresUsuario, accion: () => Promise<unknown>) {
    setErrores(v);
    if (Object.keys(v).length) return;
    setGuardando(true);
    setErrorGuardar(null);
    try {
      await accion();
      volver();
    } catch (e: unknown) {
      setErrorGuardar(e instanceof ApiError ? e.message : "No se pudo guardar el usuario."); // ej: 409 "Ese correo ya está registrado."
    } finally {
      setGuardando(false);
    }
  }

  const crear = () => guardar(validarNuevo(nuevo), () => usuarioApi.crear({ ...nuevo, email: nuevo.email.trim() }));
  const actualizar = () => guardar(validarEdicion(edicion), () => usuarioApi.actualizar(usuarioId, edicion));

  return {
    esNuevo, nuevo, edicion, email, errores, cargando, guardando, error: errorGuardar ?? errorCarga,
    setN, setE, setActivo, crear, actualizar, volver,
  };
}
