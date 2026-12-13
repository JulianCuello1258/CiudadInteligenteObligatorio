// Tipos de la app: mismos DTOs que usa la web, en camelCase (así los serializa la API). Las fechas llegan como string ISO.

export type LoginRespuesta = {
  requiereCodigo: boolean;
  accessToken: string;
  expiresAtUtc: string;
  nombre: string;
  rol: string;
};

export type Rol = "Ciudadano" | "Empleado" | "Administrador";
