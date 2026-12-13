// Tipos de la app: son los mismos DTOs que usa la web (CiudadInteligenteObligatorio/DTOs y Models),
// con los nombres en camelCase porque así los serializa la API en JSON.
// Las fechas llegan como string ISO.
export * from "./auth";
export * from "./catalogo";
export * from "./reporteLectura";
export * from "./reporteEscritura";
export * from "./reparacion";
export * from "./obrasRecursos";
export * from "./usuarios";
export * from "./estadisticas";
