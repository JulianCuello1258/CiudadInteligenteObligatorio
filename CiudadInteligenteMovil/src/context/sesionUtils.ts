// Tipos y funciones puras de la sesión.
export type DatosSesion = {
  token: string;
  nombre: string;
  rol: string;
  usuarioId: number;
  expiraUtc: string;
};

// El token JWT tiene 3 partes separadas por puntos: encabezado.datos.firma
// En "datos" (base64url) viene el claim "sub" con el Id del usuario
export function leerUsuarioId(token: string): number {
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

export function vigente(s: DatosSesion | null) {
  return !!s && !!s.token && new Date(s.expiraUtc).getTime() > Date.now();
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
