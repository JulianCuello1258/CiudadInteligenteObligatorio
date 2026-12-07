using System.Net.Http.Headers;
using System.Net.Http.Json;
using CiudadInteligenteObligatorio.DTOs;
using CiudadInteligenteObligatorio.Models;
using Microsoft.AspNetCore.Components.Forms;

namespace CiudadInteligenteObligatorio.Service
{
    // Todo lo relacionado a reportes: buscar, ver, crear, fotos, gestión del administrador, categorías e IA
    public class ReporteApiService : ApiBase
    {
        public ReporteApiService(HttpClient http, SesionUsuario sesion) : base(http, sesion)
        {
        }

        // GET api/reportes/buscar?pagina=1&tamanio=10&categoriaId=...&ordenarPor=fecha&descendente=true  (YA EXISTE)
        public async Task<PaginaResultado> GetAllAsync(FiltroReportes filtro)
        {
            var url = $"api/reportes/buscar?pagina={filtro.Pagina}&tamanio={filtro.Tamanio}";

            if (filtro.CategoriaId.HasValue)
                url += $"&categoriaId={filtro.CategoriaId.Value}";
            if (filtro.AutorId.HasValue)
                url += $"&autorId={filtro.AutorId.Value}";
            if (filtro.EmpleadoId.HasValue)
                url += $"&empleadoId={filtro.EmpleadoId.Value}";
            if (!string.IsNullOrWhiteSpace(filtro.Estado))
                url += $"&estado={Uri.EscapeDataString(filtro.Estado)}";
            if (!string.IsNullOrWhiteSpace(filtro.Prioridad))
                url += $"&prioridad={Uri.EscapeDataString(filtro.Prioridad)}";
            if (filtro.FechaDesde.HasValue)
                url += $"&fechaDesde={filtro.FechaDesde.Value:yyyy-MM-dd}";
            if (filtro.FechaHasta.HasValue)
                url += $"&fechaHasta={filtro.FechaHasta.Value:yyyy-MM-dd}";
            if (!string.IsNullOrWhiteSpace(filtro.OrdenarPor))
                url += $"&ordenarPor={Uri.EscapeDataString(filtro.OrdenarPor)}&descendente={(filtro.Descendente ? "true" : "false")}";

            return await GetJsonAsync<PaginaResultado>(url);
        }

        // GET api/reportes/{id}  (YA EXISTE)
        public async Task<ReporteReadDto> GetByIdAsync(int id)
        {
            return await GetJsonAsync<ReporteReadDto>($"api/reportes/{id}");
        }

        // POST api/reportes  (YA EXISTE) - el reporte se crea en estado "Reportado"; el autor sale del token
        public async Task<ReporteReadDto> CreateAsync(ReporteCreateDto dto)
        {
            return await PostJsonAsync<ReporteReadDto>("api/reportes", dto);
        }

        // POST api/reportes/{id}/fotos  (multipart, campo "fotos")  (YA EXISTE)
        // Las fotos quedan "sin verificar" hasta que las revisa un administrador
        public async Task UploadFotosAsync(int id, IBrowserFile imagen)
        {
            using var contenido = new MultipartFormDataContent();
            AgregarFotos(contenido, new[] { imagen });
            await PostMultipartAsync($"api/reportes/{id}/fotos", contenido);
        }

        // POST api/reportes/{id}/fotos/{fotoId}/verificacion - el administrador marca la foto como verificada
        public async Task VerificarFotoAsync(int id, int fotoId)
        {
            await PostSinRespuestaAsync($"api/reportes/{id}/fotos/{fotoId}/verificacion", null);
        }

        // POST api/reportes/{id}/verificacion - confirma categoría y tipo, y define la prioridad (el estado sigue Reportado)
        public async Task VerificarAsync(int id, VerificacionDto dto)
        {
            await PostSinRespuestaAsync($"api/reportes/{id}/verificacion", dto);
        }

        // POST api/reportes/{id}/respuestas - respuesta del administrador al ciudadano
        public async Task ResponderAsync(int id, RespuestaCreateDto dto)
        {
            await PostSinRespuestaAsync($"api/reportes/{id}/respuestas", dto);
        }

        // PUT api/reportes/{id}/estado - "En proceso" (empleado asignado) o "Rechazado" con motivo (administrador)
        public async Task CambiarEstadoAsync(int id, CambioEstadoDto dto)
        {
            await PutJsonAsync($"api/reportes/{id}/estado", dto);
        }

        // POST api/reportes/{id}/solucion  (multipart: resultadoEsperado, comentario, fotos)  (FALTA)
        // Solo el líder o un administrador. Pasa a "Solucionado" y la API guarda el tiempo transcurrido.
        public async Task MarcarSolucionadoAsync(int id, SolucionDto dto, List<IBrowserFile> fotos)
        {
            using var contenido = new MultipartFormDataContent();
            contenido.Add(new StringContent(dto.ResultadoEsperado == true ? "true" : "false"), "resultadoEsperado");
            contenido.Add(new StringContent(dto.Comentario ?? ""), "comentario");
            AgregarFotos(contenido, fotos);
            await PostMultipartAsync($"api/reportes/{id}/solucion", contenido);
        }

        // POST api/reportes/{id}/confirmacion  (FALTA)
        // El autor o un administrador confirma la solución o reabre el reporte
        public async Task ConfirmarSolucionAsync(int id, ConfirmacionSolucionDto dto)
        {
            await PostSinRespuestaAsync($"api/reportes/{id}/confirmacion", dto);
        }

        // POST api/reportes/{id}/duplicado
        // El administrador vincula este reporte a un reporte principal
        public async Task MarcarDuplicadoAsync(int id, MarcarDuplicadoDto dto)
        {
            await PostSinRespuestaAsync($"api/reportes/{id}/duplicado", dto);
        }

        // GET api/categorias  (YA EXISTE) - cada categoría trae sus tipos de problema
        public async Task<List<Categoria>> GetCategoriasAsync()
        {
            return await GetJsonAsync<List<Categoria>>("api/categorias");
        }

        // POST api/AI/analizar-imagen  (YA EXISTE) - la IA sugiere categoría, tipo y descripción
        public async Task<SugerenciaReporteDto?> AnalizarImagenAsync(IBrowserFile archivo)
        {
            using var contenido = new MultipartFormDataContent();
            var stream = archivo.OpenReadStream(2 * 1024 * 1024);
            var archivoContenido = new StreamContent(stream);
            archivoContenido.Headers.ContentType = new MediaTypeHeaderValue(archivo.ContentType);
            contenido.Add(archivoContenido, "imagen", archivo.Name);

            var response = await Http.PostAsync("api/AI/analizar-imagen", contenido);
            await VerificarAsync(response);
            return await response.Content.ReadFromJsonAsync<SugerenciaReporteDto>();
        }
    }
}
