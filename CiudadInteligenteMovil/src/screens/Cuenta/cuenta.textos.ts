// Texto de las notificaciones según el rol.
export function textoNotificaciones(rol?: string) {
  const que =
    rol === "Administrador"
      ? "Te notificamos cuando entra un reporte nuevo."
      : rol === "Empleado"
        ? "Te notificamos cuando te asignan una tarea o uno de tus reportes cambia de estado."
        : "Te notificamos cuando uno de tus reportes cambia de estado.";
  return `${que} La app revisa los cambios mientras está abierta y cada vez que vuelves a ella.`;
}
