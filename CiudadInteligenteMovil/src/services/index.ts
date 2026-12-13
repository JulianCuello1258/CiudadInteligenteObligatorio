// Servicios de la app: uno por cada *ApiService.cs de la web, con los mismos endpoints.
import {
  agregarFotos,
  FotoLocal,
  getJson,
  postJson,
  postMultipart,
  postSinRespuesta,
  putJson,
  query,
} from "./api";
import {
  AsignacionCreateDto,
  AvanceCreateDto,
  CambioEstadoDto,
  Categoria,
  ConfirmacionSolucionDto,
  EstadisticasDto,
  FiltroReportes,
  LoginRespuesta,
  MarcarDuplicadoDto,
  ObraDto,
  PaginaAuditoria,
  PaginaResultado,
  RecursoDto,
  ReporteCreateDto,
  ReporteReadDto,
  RespuestaCreateDto,
  SolucionDto,
  SugerenciaReporteDto,
  UsuarioCreateDto,
  UsuarioReadDto,
  UsuarioUpdateDto,
  VerificacionDto,
} from "../types";
import { ApiError } from "./api";

// ---------------- AutenticacionApiService ----------------
export const authApi = {
  // POST api/auth/login. Devuelve null si el email o la contraseña son incorrectos (401).
  // Si es Administrador, la respuesta viene con requiereCodigo = true y sin token.
  async login(email: string, password: string): Promise<LoginRespuesta | null> {
    try {
      return await postJson<LoginRespuesta>("api/auth/login", { email, password });
    } catch (e) {
      if (e instanceof ApiError && e.codigo === 401) return null;
      throw e;
    }
  },
  // POST api/auth/register. Devuelve false si el email ya está registrado (409).
  async registrar(nombre: string, email: string, password: string): Promise<boolean> {
    try {
      await postSinRespuesta("api/auth/register", { nombre, email, password });
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.codigo === 409) return false;
      throw e;
    }
  },
  // POST api/auth/verificar. Segundo paso del login del administrador.
  // Devuelve null si el código es incorrecto o venció (400/401).
  async verificarCodigo(email: string, codigo: string): Promise<LoginRespuesta | null> {
    try {
      return await postJson<LoginRespuesta>("api/auth/verificar", { email, codigo });
    } catch (e) {
      if (e instanceof ApiError && (e.codigo === 400 || e.codigo === 401)) return null;
      throw e;
    }
  },
};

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

// ---------------- ReparacionApiService ----------------
export const reparacionApi = {
  // POST api/reportes/{id}/asignacion
  asignar(reporteId: number, dto: AsignacionCreateDto) {
    return postSinRespuesta(`api/reportes/${reporteId}/asignacion`, dto);
  },
  // GET api/reportes/buscar?empleadoId=5 (reportes asignados a ese empleado)
  tareas(empleadoId: number, pagina: number, tamanio = 10, estado?: string | null) {
    return getJson<PaginaResultado>(
      "api/reportes/buscar" + query({ empleadoId, pagina, tamanio, estado }),
    );
  },
  // POST api/reportes/{id}/avances (multipart)
  agregarAvance(reporteId: number, dto: AvanceCreateDto, fotos: FotoLocal[], clave?: string) {
    const form = new FormData();
    form.append("tipo", dto.tipo);
    form.append("descripcion", dto.descripcion ?? "");
    form.append("dificultades", dto.dificultades ?? "");
    form.append("abordajeDificultades", dto.abordajeDificultades ?? "");
    form.append("recursosUsados", dto.recursosUsados ?? "");
    if (dto.reemplazaAId != null) form.append("reemplazaAId", String(dto.reemplazaAId));
    agregarFotos(form, fotos);
    return postMultipart(`api/reportes/${reporteId}/avances`, form, clave);
  },
};

// ---------------- UsuarioApiService ----------------
export const usuarioApi = {
  getAll(rol?: string | null) {
    return getJson<UsuarioReadDto[]>("api/usuarios" + query({ rol }));
  },
  getById(id: number) {
    return getJson<UsuarioReadDto>(`api/usuarios/${id}`);
  },
  crear(dto: UsuarioCreateDto) {
    return postJson<UsuarioReadDto>("api/usuarios", dto);
  },
  actualizar(id: number, dto: UsuarioUpdateDto) {
    return putJson(`api/usuarios/${id}`, dto);
  },
};

// ---------------- RecursoApiService ----------------
export const recursoApi = {
  getAll(estado?: string | null) {
    return getJson<RecursoDto[]>("api/recursos" + query({ estado }));
  },
  getById(id: number) {
    return getJson<RecursoDto>(`api/recursos/${id}`);
  },
  crear(dto: RecursoDto) {
    return postJson<RecursoDto>("api/recursos", dto);
  },
  actualizar(id: number, dto: RecursoDto) {
    return putJson(`api/recursos/${id}`, dto);
  },
};

// ---------------- ObraApiService ----------------
export const obraApi = {
  getAll() {
    return getJson<ObraDto[]>("api/obras");
  },
  // trae también los reportes vinculados
  getById(id: number) {
    return getJson<ObraDto>(`api/obras/${id}`);
  },
  crear(dto: ObraDto) {
    return postJson<ObraDto>("api/obras", dto);
  },
  actualizar(id: number, dto: ObraDto) {
    return putJson(`api/obras/${id}`, dto);
  },
  // POST api/obras/{obraId}/reportes/{reporteId} (sin body)
  vincularReporte(obraId: number, reporteId: number) {
    return postSinRespuesta(`api/obras/${obraId}/reportes/${reporteId}`);
  },
};

// ---------------- EstadisticaApiService ----------------
export const estadisticaApi = {
  // GET api/estadisticas?fechaDesde=2026-01-01&fechaHasta=2026-12-31 (fechas opcionales, yyyy-MM-dd)
  obtener(desde?: string | null, hasta?: string | null) {
    return getJson<EstadisticasDto>("api/estadisticas" + query({ fechaDesde: desde, fechaHasta: hasta }));
  },
};

// ---------------- AuditoriaApiService ----------------
export const auditoriaApi = {
  // GET api/auditoria?pagina=1&tamanio=20&cosa=Obra&cosaId=3
  buscar(pagina: number, tamanio: number, cosa?: string | null, cosaId?: number | null) {
    return getJson<PaginaAuditoria>("api/auditoria" + query({ pagina, tamanio, cosa, cosaId }));
  },
};
