// ---------- Fechas escritas a mano (reemplazan a <input type="date">) ----------
// Devuelve un mensaje de error si el texto no es una fecha "AAAA-MM-DD" válida; null si está vacío o es correcto.
export function errorFecha(texto: string): string | null {
  const t = texto.trim();
  if (!t) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return "Usa el formato AAAA-MM-DD.";
  const [a, m, d] = t.split("-").map(Number);
  const fecha = new Date(a, m - 1, d);
  if (fecha.getFullYear() !== a || fecha.getMonth() !== m - 1 || fecha.getDate() !== d) return "La fecha no es válida.";
  return null;
}

// Texto -> valor para la API (null si está vacío o mal escrito)
export const fechaOVacio = (texto: string) => (texto.trim() && !errorFecha(texto) ? texto.trim() : null);
