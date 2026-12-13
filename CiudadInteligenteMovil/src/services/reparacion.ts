import { agregarFotos, FotoLocal, getJson, postMultipart, postSinRespuesta, query } from "./api";
import { AsignacionCreateDto, AvanceCreateDto, PaginaResultado } from "../types";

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
