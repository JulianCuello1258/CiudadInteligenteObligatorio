import { colors } from "../../theme/theme";

// [fondo, texto, borde] por estado (Estilos.Estado de la web)
export const coloresEstado: Record<string, [string, string, string]> = {
  reportado: [colors.infoBg, colors.navy, colors.infoBorder],
  verificado: [colors.warnBg, colors.warnText, colors.warnBorder],
  "en-revision": [colors.warnBg, colors.warnText, colors.warnBorder],
  asignado: [colors.asignadoBg, colors.asignadoText, colors.asignadoBorder],
  "en-proceso": [colors.activoBg, colors.activoText, colors.activoBorder],
  "en-reparacion": [colors.activoBg, colors.activoText, colors.activoBorder],
  solucionado: [colors.successBg, colors.successText, colors.successBorder],
  finalizada: [colors.successBg, colors.successText, colors.successBorder],
  disponible: [colors.successBg, colors.successText, colors.successBorder],
  activo: [colors.successBg, colors.successText, colors.successBorder],
  rechazado: [colors.dangerBg, colors.dangerText, colors.dangerBorder],
  inactivo: [colors.dangerBg, colors.dangerText, colors.dangerBorder],
  planificada: [colors.infoBg, colors.navy, colors.infoBorder],
  "en-ejecucion": [colors.activoBg, colors.activoText, colors.activoBorder],
  "en-uso": [colors.activoBg, colors.activoText, colors.activoBorder],
  duplicado: [colors.neutralBg, colors.muted, colors.neutralBorder],
  "en-mantenimiento": [colors.warnBg, colors.warnText, colors.warnBorder],
};

// [texto, punto] por prioridad (Estilos.Prioridad de la web)
export const coloresPrioridad: Record<string, [string, string]> = {
  alta: [colors.dangerText, colors.dangerDot],
  media: [colors.warnText, colors.gold],
  baja: [colors.successText, colors.successDot],
};
