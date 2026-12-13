// Ordena una lista por fecha de registro, de la más vieja a la más nueva.
export const porFecha = <T extends { fechaRegistro: string }>(lista: T[]) =>
  [...lista].sort((a, b) => new Date(a.fechaRegistro).getTime() - new Date(b.fechaRegistro).getTime());
