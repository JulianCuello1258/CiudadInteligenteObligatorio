using CiudadInteligenteObligatorio.DTOs;

namespace CiudadInteligenteObligatorio.Service
{
    // Registro de auditoría (quién cambió qué y cuándo). El endpoint FALTA en la API.
    public class AuditoriaApiService : ApiBase
    {
        public AuditoriaApiService(HttpClient http, SesionUsuario sesion) : base(http, sesion)
        {
        }

        // GET api/auditoria?pagina=1&tamanio=20&cosa=Obra&cosaId=3  (cosa y cosaId son opcionales)
        public async Task<PaginaAuditoria> BuscarAsync(int pagina, int tamanio, string? cosa, int? cosaId = null)
        {
            var url = $"api/auditoria?pagina={pagina}&tamanio={tamanio}";
            if (!string.IsNullOrWhiteSpace(cosa))
            {
                url += $"&cosa={Uri.EscapeDataString(cosa)}";
            }
            if (cosaId.HasValue)
            {
                url += $"&cosaId={cosaId.Value}";
            }
            return await GetJsonAsync<PaginaAuditoria>(url);
        }
    }
}
