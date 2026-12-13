// Cola de cambios pendientes (modo sin conexión, clase 07: SIGMA_Opcion_1_Express_PostgreSQL_AsyncStorage).
// Si al crear un reporte, un avance o un informe no hay conexión con la API, el cambio se guarda en una
// cola persistente de AsyncStorage. Al volver la conexión (NetInfo) o con "Sincronizar ahora", la cola se
// procesa en orden contra la API, con los mismos endpoints de siempre (no hace falta un endpoint /sync).
// La cola es por usuario: se envía con el token de quien la creó.
export type { Pendiente, EstadoCola } from "./colaTipos";
export { escucharCola, setUsuarioCola, descartar, reintentar } from "./colaAlmacen";
export { MAX_INTENTOS, agotado } from "./colaTipos";
export { claveFoto } from "./colaEnvio";
export { encolarReporte, encolarAvance, describir } from "./colaEncolar";
export { sincronizar } from "./colaSincronizar";
