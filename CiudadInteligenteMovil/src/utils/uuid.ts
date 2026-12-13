// UUID v4 para la clave de idempotencia (manual de persistencia offline, clase 07:
// "id: string; // Key de idempotencia (UUIDv4)").
export function nuevoUuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}
