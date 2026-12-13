// Tipos de la app: mismos DTOs que usa la web, en camelCase (así los serializa la API). Las fechas llegan como string ISO.

export type AsignacionCreateDto = { empleadoIds: number[]; liderId: number | null; recursoIds: number[] };

export type AvanceCreateDto = {
  tipo: string; // "Avance" | "Informe"
  descripcion: string;
  dificultades: string;
  abordajeDificultades: string;
  recursosUsados: string;
  reemplazaAId?: number | null;
};
