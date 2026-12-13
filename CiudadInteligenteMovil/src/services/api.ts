// Cliente HTTP de la app, dividido en piezas: apiUrl, apiError, sesionApi, http y formularios.
export { setToken, setAlVencerSesion } from "./sesionApi";
export { getApiUrlAutomatica, getApiUrl, usaUrlManual, setApiUrl } from "../config/api";
export { ApiError } from "./apiError";
export { getJson, postJson, postSinRespuesta, deleteJson, putJson, postMultipart } from "./http";
export type { FotoLocal } from "./formularios";
export { agregarFotos, query } from "./formularios";
