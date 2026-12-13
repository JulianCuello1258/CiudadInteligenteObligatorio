// Lógica de la pantalla de inicio de sesión: pantalla -> hook -> servicio.
import { useState } from "react";
import { useRouter } from "expo-router";
import { authApi } from "../services";
import { ApiError } from "../services/api";
import { inicioDelRol, useSesion } from "../context/SesionContext";
import { ErroresLogin, validarLogin } from "../screens/Auth/validacionAuth";

export function useLogin() {
  const router = useRouter();
  const { iniciar, estaLogueado, sesion } = useSesion();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState<ErroresLogin>({});
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function entrar() {
    const v = validarLogin(email, password);
    setErrores(v);
    if (Object.keys(v).length) return;

    setCargando(true);
    setError(null);
    try {
      const respuesta = await authApi.login(email.trim(), password);
      if (!respuesta) {
        // No se dice cuál de los dos datos está mal
        setError("Correo o contraseña incorrectos.");
        return;
      }
      // Administrador: la API manda un código de un solo uso al correo y hay que ingresarlo
      if (respuesta.requiereCodigo) {
        router.push({ pathname: "/verificar-codigo", params: { email: email.trim() } });
        return;
      }
      await iniciar(respuesta);
      // Cada rol arranca en su pantalla principal
      router.replace(inicioDelRol(respuesta.rol));
    } catch (e) {
      // 403 = usuario inactivo
      setError(
        e instanceof ApiError && e.codigo === 403 && e.message.startsWith("No tienes permiso")
          ? "Tu usuario está inactivo. Comunícate con la administración."
          : e instanceof ApiError
            ? e.message
            : "No se pudo iniciar sesión. Intenta de nuevo.",
      );
    } finally {
      setCargando(false);
    }
  }

  const redirigirA = estaLogueado && sesion ? inicioDelRol(sesion.rol) : null;
  return { email, setEmail, password, setPassword, errores, error, cargando, entrar, redirigirA };
}
