// Validaciones puras de los formularios de acceso (se pueden testear sin pantalla).
export const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export type ErroresLogin = { email?: string; password?: string };

export function validarLogin(email: string, password: string): ErroresLogin {
  const v: ErroresLogin = {};
  if (!email.trim()) v.email = "El correo es obligatorio";
  else if (!emailValido(email)) v.email = "Correo no válido";
  if (!password) v.password = "La contraseña es obligatoria";
  return v;
}

export type ModeloRegistro = { nombre: string; email: string; password: string; confirmarPassword: string };

export function validarRegistro(m: ModeloRegistro): Record<string, string> {
  const v: Record<string, string> = {};
  if (!m.nombre.trim()) v.nombre = "El nombre es obligatorio";
  if (!m.email.trim()) v.email = "El correo es obligatorio";
  else if (!emailValido(m.email)) v.email = "Correo no válido";
  if (!m.password) v.password = "La contraseña es obligatoria";
  else if (m.password.length < 8) v.password = "La contraseña debe tener al menos 8 caracteres";
  if (m.confirmarPassword !== m.password) v.confirmarPassword = "Las contraseñas no coinciden";
  return v;
}

export type ErroresCodigo = { email?: string; codigo?: string };

export function validarCodigo(email: string, codigo: string): ErroresCodigo {
  const v: ErroresCodigo = {};
  if (!email.trim()) v.email = "El correo es obligatorio";
  else if (!emailValido(email)) v.email = "Correo no válido";
  if (!codigo.trim()) v.codigo = "El código es obligatorio";
  else if (codigo.trim().length !== 6) v.codigo = "El código tiene 6 caracteres";
  return v;
}
