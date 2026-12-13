// Lógica pura de la ficha de la obra (se puede testear sin pantalla).
import { RegistroAuditoriaReadDto } from "../../types";

// Número de reporte válido (entero positivo) o 0 si el texto no lo es
export function numeroDeReporte(texto: string) {
  const limpio = texto.trim();
  return /^\d+$/.test(limpio) ? Number(limpio) : 0;
}

// Historial en orden cronológico (del más viejo al más nuevo)
export function ordenarHistorial(historial: RegistroAuditoriaReadDto[]) {
  return [...historial].sort((a, b) => new Date(a.fechaRegistro).getTime() - new Date(b.fechaRegistro).getTime());
}
