// Valores visuales compartidos, con los colores institucionales de la web (wwwroot/app.css).
export const colors = {
  navy: "#003366",
  navyDark: "#002347",
  blue: "#005ea5",
  sky: "#2b7bb9",
  gold: "#c49a2c",
  goldText: "#8a6500", // dorado para texto chico: contraste 4.9:1 sobre el fondo (el gold da 2.4:1)
  bg: "#f4f6f9",
  surface: "#ffffff",
  surfaceAlt: "#f8fafc",
  border: "#d5dce4",
  text: "#1d2939",
  muted: "#52606d",
  successBg: "#edf7f0",
  successText: "#1b5e34",
  successBorder: "#b7dfc4",
  dangerBg: "#fdf2f2",
  dangerText: "#9b1c1c",
  dangerBorder: "#f3c6c6",
  warnBg: "#fef9ec",
  warnText: "#7c5800",
  warnBorder: "#edd79a",
  chipBg: "#e8eef5",
  placeholder: "#667085", // 4.6:1 sobre el fondo (Mobile UX/UI: contraste mínimo 4.5:1)
  infoBg: "#eef3f9",
  infoBorder: "#c6d7eb",
  neutralBg: "#f1f2f4",
  neutralBorder: "#d9dde3",
  activoBg: "#e8f4fb",
  activoText: "#075985",
  activoBorder: "#b6dbf0",
  asignadoBg: "#eef0fb",
  asignadoText: "#3b3f9e",
  asignadoBorder: "#cbd0f2",
  dangerDot: "#c0392b",
  successDot: "#2f855a",
  goldBg: "#fbf3df",
  pista: "#eef2f6",
  bannerText: "#d6e2ef",
  conexionConRed: "#8A5A00", // barra de cambios pendientes
  conexionSinRed: "#5B5B5B", // barra sin conexión
};

// Agranda el área táctil de enlaces y botones chicos hasta unos 48 dp (Mobile UX/UI, "Tacto, gestos y respuesta")
export const hitSlop = { top: 12, bottom: 12, left: 12, right: 12 };

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

export const radius = { sm: 4, md: 8, lg: 12, pill: 999 };

export const fontSize = { xs: 11, sm: 12, base: 13, md: 15, lg: 18, xl: 24 };
