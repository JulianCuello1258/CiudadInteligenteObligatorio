// Avisos de la app (clase 11).
// - En un development build: notificaciones PUSH reales que manda la API (ver push.ts).
// - En Expo Go (no tiene push remotas desde SDK 53): notificaciones LOCALES (ejemplo 01-notificacion-local);
//   la app revisa la API cuando está abierta (como la sincronización de SIGMA_Integral: al volver
// a primer plano y cada cierto tiempo) y avisa con una notificación local cuando algo cambió:
//  - Ciudadano/Empleado: uno de sus reportes cambió de estado.
//  - Empleado: le asignaron una tarea nueva.
//  - Administrador: entró un reporte nuevo.
// Al tocar el aviso se abre el detalle (data.ruta); esa pantalla vuelve a consultar la API.
export { configurarCanal, avisosActivos, activarAvisos, desactivarAvisos } from "./avisosConfig";
export { revisarCambios } from "./avisosCambios";
