// Lógica pura de la lista de usuarios.
import { UsuarioReadDto, UsuarioUpdateDto } from "../../types";

export function mensajeCambioActivo(u: UsuarioReadDto): string {
  return u.activo
    ? `¿Desactivar a ${u.nombre}? No podrá iniciar sesión (no se borra, sus registros se conservan). Si lidera un reporte en curso, primero hay que cambiar el líder.`
    : `¿Volver a activar a ${u.nombre}?`;
}

export function dtoCambioActivo(u: UsuarioReadDto): UsuarioUpdateDto {
  return { nombre: u.nombre, rol: u.rol, area: u.area ?? "", cargo: u.cargo ?? "", activo: !u.activo };
}
