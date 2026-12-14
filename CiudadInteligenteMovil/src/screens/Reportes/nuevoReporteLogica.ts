// Lógica pura del formulario de Nuevo Reporte (se puede testear sin pantalla).
import { FotoElegida } from "../../components/reportes/FotoParaIA";
import { FotoLocal } from "../../services/api";
import { ReporteCreateDto, SugerenciaReporteDto } from "../../types";
import { MaxTextoCorto } from "../../constants/largos";

export const MaxFotos = 5;
export const MaxTamanioFoto = 10 * 1024 * 1024; // 10 MB, igual que en la API
export const MaxTamanioFotoIA = 10 * 1024 * 1024; // 10 MB, igual que ReporteApiService.AnalizarImagenAsync de la web

export const reporteVacio: ReporteCreateDto = {
  categoriaId: 0,
  tipoProblemaId: 0,
  descripcion: "",
  direccion: "",
  latitud: null,
  longitud: null,
  razon: "",
};

export type Errores = Partial<Record<keyof ReporteCreateDto, string>>;

// Mismas validaciones (y mensajes) que DTOs/ReporteCreateDto.cs de la web
export function validar(r: ReporteCreateDto): Errores {
  const e: Errores = {};
  if (r.categoriaId < 1) e.categoriaId = "Elige una categoría";
  if (r.tipoProblemaId < 1) e.tipoProblemaId = "Elige el tipo de problema";
  if (!r.descripcion.trim()) e.descripcion = "La descripción es obligatoria";
  else if (r.descripcion.length < 10 || r.descripcion.length > MaxTextoCorto) e.descripcion = `La descripción debe tener entre 10 y ${MaxTextoCorto} caracteres`;
  if (!r.direccion.trim()) e.direccion = "La dirección es obligatoria";
  else if (r.direccion.length < 3 || r.direccion.length > 200) e.direccion = "La dirección debe tener entre 3 y 200 caracteres";
  if (r.latitud == null || r.longitud == null) e.latitud = "Elige la ubicación en el mapa";
  else if (r.latitud < -90 || r.latitud > 90) e.latitud = "La latitud debe estar entre -90 y 90";
  else if (r.longitud < -180 || r.longitud > 180) e.latitud = "La longitud debe estar entre -180 y 180";
  if (r.razon.length > 100) e.razon = "Máximo 100 caracteres";
  return e;
}

// A la IA solo se manda JPG, PNG o WEBP de hasta 10 MB (como la web)
export function fotoValidaParaIA(foto: FotoElegida) {
  return ["image/jpeg", "image/png", "image/webp"].includes(foto.tipo) && !(foto.tamanio != null && foto.tamanio > MaxTamanioFotoIA);
}

// La foto de la IA también se guarda en el reporte si es una imagen de hasta 10 MB
export function fotoParaGuardar(foto: FotoElegida): FotoElegida | null {
  return foto.tipo.startsWith("image/") && (foto.tamanio == null || foto.tamanio <= MaxTamanioFoto) ? foto : null;
}

// Fotos a subir: las elegidas en el paso 3 y, si entra, la que analizó la IA
export function fotosParaSubir(fotos: FotoLocal[], fotoIA: FotoElegida | null): FotoLocal[] {
  const lista = [...fotos];
  if (fotoIA && lista.length < MaxFotos && !lista.some((f) => f.uri === fotoIA.uri || f.nombre === fotoIA.nombre)) {
    lista.unshift({ uri: fotoIA.uri, nombre: fotoIA.nombre, tipo: fotoIA.tipo });
  }
  return lista;
}

export function aplicarUbicacion(lat: number, lng: number, direccion: string): Partial<ReporteCreateDto> {
  const cambios: Partial<ReporteCreateDto> = { latitud: lat, longitud: lng };
  if (direccion.trim()) cambios.direccion = direccion.length > 200 ? direccion.slice(0, 200) : direccion;
  return cambios;
}

export function mensajeError(idCreado: number | null, mensajeApi: string | null): string {
  if (mensajeApi != null) return idCreado != null ? `El reporte se creó (N° ${idCreado}), pero no se pudieron subir las fotos: ${mensajeApi}` : mensajeApi;
  return idCreado != null ? `El reporte se creó (N° ${idCreado}), pero no se pudieron subir las fotos.` : "No se pudo crear el reporte. Prueba de nuevo.";
}

// Aplica lo que sugirió la IA (igual que CrearReporte.razor): si cambia la categoría se borra el tipo
export function aplicarSugerencia(r: ReporteCreateDto, s: SugerenciaReporteDto): ReporteCreateDto {
  const nuevo = { ...r };
  if (s.categoriaId != null) {
    nuevo.categoriaId = s.categoriaId;
    nuevo.tipoProblemaId = 0;
  }
  if (s.tipoProblemaId != null) nuevo.tipoProblemaId = s.tipoProblemaId;
  if (s.descripcion && s.descripcion.trim()) nuevo.descripcion = s.descripcion;
  return nuevo;
}
