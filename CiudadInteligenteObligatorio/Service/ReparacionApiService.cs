using CiudadInteligenteObligatorio.DTOs;
using Microsoft.AspNetCore.Components.Forms;

namespace CiudadInteligenteObligatorio.Service
{
    // El trabajo de reparación: asignar empleados/recursos, tareas del empleado, avances e informes
    public class ReparacionApiService : ApiBase
    {
        public ReparacionApiService(HttpClient http, SesionUsuario sesion) : base(http, sesion)
        {
        }

        // POST api/reportes/{id}/asignacion  (FALTA en la API)
        // Solo para reportes verificados. Exactamente un líder. Asignar no cambia el estado del reporte
        // y los recursos a "En uso" (solo se aceptan recursos "Disponible").
        public async Task AsignarAsync(int reporteId, AsignacionCreateDto dto)
        {
            await PostSinRespuestaAsync($"api/reportes/{reporteId}/asignacion", dto);
        }

        // GET api/reportes/buscar?empleadoId=5  (FALTA el filtro empleadoId en la API)
        // Devuelve los reportes asignados a ese empleado (en curso y finalizados)
        public async Task<PaginaResultado> GetTareasAsync(int empleadoId, int pagina, int tamanio = 10, string? estado = null)
        {
            var url = $"api/reportes/buscar?empleadoId={empleadoId}&pagina={pagina}&tamanio={tamanio}";
            if (!string.IsNullOrWhiteSpace(estado))
            {
                url += $"&estado={Uri.EscapeDataString(estado)}";
            }
            return await GetJsonAsync<PaginaResultado>(url);
        }

        // POST api/reportes/{id}/avances  (multipart)  (FALTA en la API)
        // Campos: tipo, descripcion, dificultades, abordajeDificultades, recursosUsados, reemplazaAId y fotos
        public async Task AgregarAvanceAsync(int reporteId, AvanceCreateDto dto, List<IBrowserFile> fotos)
        {
            using var contenido = new MultipartFormDataContent();
            contenido.Add(new StringContent(dto.Tipo), "tipo");
            contenido.Add(new StringContent(dto.Descripcion ?? ""), "descripcion");
            contenido.Add(new StringContent(dto.Dificultades ?? ""), "dificultades");
            contenido.Add(new StringContent(dto.AbordajeDificultades ?? ""), "abordajeDificultades");
            contenido.Add(new StringContent(dto.RecursosUsados ?? ""), "recursosUsados");
            if (dto.ReemplazaAId.HasValue)
            {
                contenido.Add(new StringContent(dto.ReemplazaAId.Value.ToString()), "reemplazaAId");
            }
            AgregarFotos(contenido, fotos);
            await PostMultipartAsync($"api/reportes/{reporteId}/avances", contenido);
        }
    }
}
