// Tipos de la app: mismos DTOs que usa la web, en camelCase (así los serializa la API). Las fechas llegan como string ISO.

export type UsuarioReadDto = {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  area: string;
  cargo: string;
  activo: boolean;
  fechaRegistro: string;
};

export type UsuarioCreateDto = {
  nombre: string;
  email: string;
  password: string;
  rol: string;
  area: string;
  cargo: string;
};

export type UsuarioUpdateDto = { nombre: string; rol: string; area: string; cargo: string; activo: boolean };
