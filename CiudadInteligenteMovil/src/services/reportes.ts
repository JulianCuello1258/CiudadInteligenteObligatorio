import { agregarFotos, FotoLocal, getJson, postJson, postMultipart, postSinRespuesta, putJson, query } from "./api";
import {
  CambioEstadoDto,
  Categoria,
  ConfirmacionSolucionDto,
  FiltroReportes,
  MarcarDuplicadoDto,
  PaginaResultado,
  ReporteCreateDto,
  ReporteReadDto,
  RespuestaCreateDto,
  SolucionDto,
  SugerenciaReporteDto,
  VerificacionDto,
} from "../types";

// ---------------- ReporteApiService ----------------
export const reporteApi = {
  // GET api/reportes/buscar?pagina=1&tamanio=10&categoriaId=...&ordenarPor=fecha&descendente=true
  buscar(f: FiltroReportes): Promise<PaginaResultado> {
    return getJson<PaginaResultado>(
      "api/reportes/buscar" +
        query({
          pagina: f.pagina ?? 1,
          tamanio: f.tamanio ?? 10,
          categoriaId: f.categoriaId,
          autorId: f.autorId,
          empleadoId: f.empleadoId,
          estado: f.estado,
          prioridad: f.prioridad,
          fechaDesde: f.fechaDesde,
          fechaHasta: f.fechaHasta,
          ordenarPor: f.ordenarPor,
          descendente: f.ordenarPor ? (f.descendente ?? true) : undefined,
        }),
    );
  },
  // GET api/reportes/{id}
  getById(id: number) {
    return getJson<ReporteReadDto>(`api/reportes/${id}`);
  },
  // POST api/reportes - se crea en estado "Reportado"; el autor sale del token
  crear(dto: ReporteCreateDto, clave?: string) {
    return postJson<ReporteReadDto>("api/reportes", dto, clave);
  },
  // POST api/reportes/{id}/fotos (multipart, campo "fotos")
  subirFotos(id: number, fotos: FotoLocal[], clave?: string) {
    const form = new FormData();
    agregarFotos(form, fotos);
    return postMultipart(`api/reportes/${id}/fotos`, form, clave);
  },
  // POST api/reportes/{id}/fotos/{fotoId}/verificacion
  verificarFoto(id: number, fotoId: number) {
    return postSinRespuesta(`api/reportes/${id}/fotos/${fotoId}/verificacion`);
  },
  // POST api/reportes/{id}/verificacion
  verificar(id: number, dto: VerificacionDto) {
    return postSinRespuesta(`api/reportes/${id}/verificacion`, dto);
  },
  // POST api/reportes/{id}/respuestas
  responder(id: number, dto: RespuestaCreateDto) {
    return postSinRespuesta(`api/reportes/${id}/respuestas`, dto);
  },
  // PUT api/reportes/{id}/estado
  cambiarEstado(id: number, dto: CambioEstadoDto) {
    return putJson(`api/reportes/${id}/estado`, dto);
  },
  // POST api/reportes/{id}/solucion (multipart: resultadoEsperado, comentario, fotos)
  marcarSolucionado(id: number, dto: SolucionDto, fotos: FotoLocal[]) {
    const form = new FormData();
    form.append("resultadoEsperado", dto.resultadoEsperado === true ? "true" : "false");
    form.append("comentario", dto.comentario ?? "");
    agregarFotos(form, fotos);
    return postMultipart(`api/reportes/${id}/solucion`, form);
  },
  // POST api/reportes/{id}/confirmacion
  confirmarSolucion(id: number, dto: ConfirmacionSolucionDto) {
    return postSinRespuesta(`api/reportes/${id}/confirmacion`, dto);
  },
  // POST api/reportes/{id}/duplicado
  marcarDuplicado(id: number, dto: MarcarDuplicadoDto) {
    return postSinRespuesta(`api/reportes/${id}/duplicado`, dto);
  },
  // GET api/categorias - cada categoría trae sus tipos de problema
  categorias() {
    return getJson<Categoria[]>("api/categorias");
  },
  // POST api/AI/analizar-imagen (multipart, campo "imagen") - la IA sugiere categoría, tipo y descripción
  analizarImagen(foto: FotoLocal) {
    const form = new FormData();
    agregarFotos(form, [foto], "imagen");
    return postMultipart<SugerenciaReporteDto>("api/AI/analizar-imagen", form);
  },
};
