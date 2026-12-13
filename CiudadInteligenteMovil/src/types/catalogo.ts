// Tipos de la app: mismos DTOs que usa la web, en camelCase (así los serializa la API). Las fechas llegan como string ISO.

export type TipoProblema = { id: number; nombre: string };
export type Categoria = { id: number; nombre: string; tipos: TipoProblema[] };
