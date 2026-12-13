// Lógica de la pantalla de registro de ciudadanos: pantalla -> hook -> servicio.
import { useState } from "react";
import { useRouter } from "expo-router";
import { authApi } from "../services";
import { ApiError } from "../services/api";
import { ModeloRegistro, validarRegistro } from "../screens/Auth/validacionAuth";

export function useRegistro() {
  const router = useRouter();
  const [modelo, setModelo] = useState<ModeloRegistro>({ nombre: "", email: "", password: "", confirmarPassword: "" });
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const set = (campo: keyof ModeloRegistro) => (v: string) => setModelo((m) => ({ ...m, [campo]: v }));

  async function registrar() {
    const v = validarRegistro(modelo);
    setErrores(v);
    if (Object.keys(v).length) return;

    setCargando(true);
    setError(null);
    try {
      const ok = await authApi.registrar(modelo.nombre.trim(), modelo.email.trim(), modelo.password);
      if (!ok) {
        setError("El correo ya está registrado.");
        return;
      }
      router.replace("/login");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No fué posible crear la cuenta. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }

  return { modelo, set, errores, error, cargando, registrar };
}
