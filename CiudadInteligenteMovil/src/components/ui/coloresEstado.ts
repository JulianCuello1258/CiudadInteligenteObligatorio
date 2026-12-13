import { colors } from "../../theme/theme";

// [fondo, texto, borde] por estado (Estilos.Estado de la web)
export const coloresEstado: Record<string, [string, string, string]> = {
  reportado: ["#eef3f9", "#003366", "#c6d7eb"],
  verificado: [colors.warnBg, colors.warnText, colors.warnBorder],
  "en-revision": [colors.warnBg, colors.warnText, colors.warnBorder],
  asignado: ["#eef0fb", "#3b3f9e", "#cbd0f2"],
  "en-proceso": ["#e8f4fb", "#075985", "#b6dbf0"],
  "en-reparacion": ["#e8f4fb", "#075985", "#b6dbf0"],
  solucionado: [colors.successBg, colors.successText, colors.successBorder],
  finalizada: [colors.successBg, colors.successText, colors.successBorder],
  disponible: [colors.successBg, colors.successText, colors.successBorder],
  activo: [colors.successBg, colors.successText, colors.successBorder],
  rechazado: [colors.dangerBg, colors.dangerText, colors.dangerBorder],
  inactivo: [colors.dangerBg, colors.dangerText, colors.dangerBorder],
  planificada: ["#eef3f9", "#003366", "#c6d7eb"],
  "en-ejecucion": ["#e8f4fb", "#075985", "#b6dbf0"],
  "en-uso": ["#e8f4fb", "#075985", "#b6dbf0"],
  duplicado: ["#f1f2f4", "#52606d", "#d9dde3"],
  "en-mantenimiento": [colors.warnBg, colors.warnText, colors.warnBorder],
};

// [texto, punto] por prioridad (Estilos.Prioridad de la web)
export const coloresPrioridad: Record<string, [string, string]> = {
  alta: [colors.dangerText, "#c0392b"],
  media: [colors.warnText, colors.gold],
  baja: [colors.successText, "#2f855a"],
};
