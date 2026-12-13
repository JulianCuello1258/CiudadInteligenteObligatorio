// Estado de sesión que usa el cliente HTTP: el token y qué hacer si vence.
let token: string | null = null;

// Lo llama el contexto de sesión cada vez que alguien entra o sale
export function setToken(nuevo: string | null) {
  token = nuevo;
}

export const getToken = () => token;

// Qué hacer si la API responde 401 a un pedido que llevaba token (sesión vencida o inválida).
// Como en el ejemplo de seguridad de la clase 08 (if (response.status === 401) logout()),
// el contexto de sesión registra acá su función para cerrar la sesión.
let alVencerSesion: (() => void) | null = null;
export function setAlVencerSesion(fn: (() => void) | null) {
  alVencerSesion = fn;
}

export const notificarSesionVencida = () => alVencerSesion?.();
