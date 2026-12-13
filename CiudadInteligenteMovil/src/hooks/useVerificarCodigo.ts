// Lógica del segundo paso del login del administrador: pantalla -> hook -> servicio.
import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { authApi } from "../services";
import { ApiError } from "../services/api";
import { useSesion } from "../context/SesionContext";
import { ErroresCodigo, validarCodigo } from "../screens/Auth/validacionAuth";

export function useVerificarCodigo() {
  const router = useRouter();
  const { iniciar } = useSesion();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? "");
  const [codigo, setCodigo] = useState("");
  const [errores, setErrores] = useState<ErroresCodigo>({});
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function verificar() {
    const v = validarCodigo(email, codigo);
    setErrores(v);
    if (Object.keys(v).length) return;

    setCargando(true);
    setError(null);
    try {
      const respuesta = await authApi.verificarCodigo(email.trim(), codigo.trim());
      if (!respuesta || !respuesta.accessToken) {
        setError("El código es incorrecto o ya venció. Vuelve a iniciar sesión para recibir uno nuevo.");
        return;
      }
      await iniciar(respuesta);
      router.replace("/gestion");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No se pudo verificar el código. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }

  return { email, setEmail, codigo, setCodigo, errores, error, cargando, verificar };
}
