// Validaciones puras del alta y edición de usuarios.
import { Roles } from "../../constants/catalogos";
import { UsuarioCreateDto, UsuarioUpdateDto } from "../../types";

export type ErroresUsuario = Partial<Record<"nombre" | "email" | "password" | "rol" | "area" | "cargo", string>>;

export const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

// Reglas comunes de UsuarioCreateDto y UsuarioUpdateDto
function validarComunes(d: { nombre: string; area: string; cargo: string }, v: ErroresUsuario) {
  if (!d.nombre.trim()) v.nombre = "El nombre es obligatorio";
  else if (d.nombre.length > 100) v.nombre = "Máximo 100 caracteres";
  if (d.area.length > 100) v.area = "Máximo 100 caracteres";
  if (d.cargo.length > 100) v.cargo = "Máximo 100 caracteres";
}

export function validarNuevo(nuevo: UsuarioCreateDto): ErroresUsuario {
  const v: ErroresUsuario = {};
  validarComunes(nuevo, v);
  if (!nuevo.email.trim()) v.email = "El correo es obligatorio";
  else if (!emailValido(nuevo.email)) v.email = "El correo no es válido";
  if (!nuevo.password) v.password = "La contraseña es obligatoria";
  else if (nuevo.password.length < 8) v.password = "La contraseña debe tener al menos 8 caracteres";
  if (!nuevo.rol) v.rol = "El rol es obligatorio";
  else if (nuevo.rol !== "Empleado" && nuevo.rol !== "Administrador") v.rol = "Solo se crean empleados o administradores";
  return v;
}

export function validarEdicion(edicion: UsuarioUpdateDto): ErroresUsuario {
  const v: ErroresUsuario = {};
  validarComunes(edicion, v);
  if (!edicion.rol) v.rol = "El rol es obligatorio";
  else if (!Roles.includes(edicion.rol)) v.rol = "Rol no válido";
  return v;
}
