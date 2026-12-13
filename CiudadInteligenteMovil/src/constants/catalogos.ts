// Igual que Models/CosasEstaticasUtiles.cs y Models/Estilos.cs de la web.
// IMPORTANTE: los textos tienen que ser EXACTAMENTE iguales a los que valida la API.

export const Reportado = "Reportado";
export const EnProceso = "En proceso";
export const Solucionado = "Solucionado";
export const Rechazado = "Rechazado";

export const EstadosReporte = [Reportado, EnProceso, Solucionado, Rechazado];
// Los rechazados solo los ven los administradores y su autor en "Mis reportes"
export const EstadosPublicos = [Reportado, EnProceso, Solucionado];
// Reportes asignados en curso (tareas del empleado)
export const EstadosEnCurso = [Reportado, EnProceso];

// Un reporte en estos estados ya no se puede editar (solo reabrir, si está Solucionado)
export const esFinal = (estado?: string | null) => estado === Solucionado || estado === Rechazado;

export const Prioridades = ["Alta", "Media", "Baja"];
export const Roles = ["Ciudadano", "Empleado", "Administrador"];
export const EstadosObra = ["Planificada", "En ejecución", "Finalizada"];
export const TiposRecurso = ["Vehículo", "Herramienta", "Maquinaria", "Equipamiento", "Material"];
export const EstadosRecurso = ["Disponible", "En uso", "En mantenimiento", "Inactivo"];
export const EntidadesAuditadas = ["Reporte", "Usuario", "Obra", "Recurso"];

// "En ejecución" -> "en-ejecucion"
export function slug(texto?: string | null) {
  if (!texto || !texto.trim()) return "ninguno";
  return texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ /g, "-");
}

// Iniciales para el avatar: "Ana Pérez" -> "AP"
export function iniciales(nombre?: string | null) {
  if (!nombre || !nombre.trim()) return "?";
  const partes = nombre.split(" ").filter(Boolean);
  const ini = partes.length === 1 ? partes[0][0] : partes[0][0] + partes[partes.length - 1][0];
  return ini.toUpperCase();
}

// Tiempo legible: "3 días y 4 horas", "5 horas", "20 minutos"
export function duracion(ms: number) {
  const minutos = ms / 60000;
  const horasTot = minutos / 60;
  const dias = Math.floor(horasTot / 24);
  if (dias >= 1) {
    const horas = Math.floor(horasTot % 24);
    return `${dias} ${dias === 1 ? "día" : "días"} y ${horas} ${horas === 1 ? "hora" : "horas"}`;
  }
  if (horasTot >= 1) {
    const horas = Math.floor(horasTot);
    return `${horas} ${horas === 1 ? "hora" : "horas"}`;
  }
  return `${Math.max(1, Math.floor(minutos))} minutos`;
}

// Tiempo desde que se creó hasta que se solucionó (null si Aún no se solucionó)
export function tiempoResolucion(r: { fechaRegistro: string; fechaSolucion?: string | null }) {
  if (!r.fechaSolucion) return null;
  return new Date(r.fechaSolucion).getTime() - new Date(r.fechaRegistro).getTime();
}

// Formatos de fecha (la web usa dd/MM/yyyy y dd/MM/yyyy HH:mm)
const dos = (n: number) => String(n).padStart(2, "0");
export function fecha(iso?: string | null) {
  if (!iso) return "";
  // "yyyy-MM-dd" (DateOnly) se lee como fecha local, no UTC (si no, en Uruguay mostraría el día anterior)
  const soloFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const d = soloFecha ? new Date(+soloFecha[1], +soloFecha[2] - 1, +soloFecha[3]) : new Date(iso);
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
}
export function fechaHora(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return `${fecha(iso)} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}
// Date -> "yyyy-MM-dd" (formato que esperan los filtros y DateOnly de la API)
export function aIsoFecha(d: Date) {
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}
