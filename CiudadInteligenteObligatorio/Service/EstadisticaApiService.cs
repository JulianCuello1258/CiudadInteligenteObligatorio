using CiudadInteligenteObligatorio.DTOs;

namespace CiudadInteligenteObligatorio.Service
{
    // Estadísticas para el administrador. El endpoint FALTA en la API.
    public class EstadisticaApiService : ApiBase
    {
        public EstadisticaApiService(HttpClient http, SesionUsuario sesion) : base(http, sesion)
        {
        }

        // GET api/estadisticas?fechaDesde=2026-01-01&fechaHasta=2026-12-31  (las fechas son opcionales)
        public async Task<EstadisticasDto> ObtenerAsync(DateOnly? desde, DateOnly? hasta)
        {
            var url = "api/estadisticas";
            var parametros = new List<string>();

            if (desde.HasValue)
                parametros.Add($"fechaDesde={desde.Value:yyyy-MM-dd}");
            if (hasta.HasValue)
                parametros.Add($"fechaHasta={hasta.Value:yyyy-MM-dd}");

            if (parametros.Count > 0)
            {
                url += "?" + string.Join("&", parametros);
            }

            return await GetJsonAsync<EstadisticasDto>(url);
        }
    }
}
