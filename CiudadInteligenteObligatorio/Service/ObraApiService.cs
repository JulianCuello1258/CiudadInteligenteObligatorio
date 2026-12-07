using CiudadInteligenteObligatorio.DTOs;

namespace CiudadInteligenteObligatorio.Service
{
    // Obras públicas (solo administrador). TODOS estos endpoints FALTAN en la API.
    public class ObraApiService : ApiBase
    {
        public ObraApiService(HttpClient http, SesionUsuario sesion) : base(http, sesion)
        {
        }

        // GET api/obras
        public async Task<List<ObraDto>> GetAllAsync()
        {
            return await GetJsonAsync<List<ObraDto>>("api/obras");
        }

        // GET api/obras/{id}  (trae también los reportes vinculados)
        public async Task<ObraDto> GetByIdAsync(int id)
        {
            return await GetJsonAsync<ObraDto>($"api/obras/{id}");
        }

        // POST api/obras
        public async Task<ObraDto> CreateAsync(ObraDto dto)
        {
            return await PostJsonAsync<ObraDto>("api/obras", dto);
        }

        // PUT api/obras/{id}
        public async Task UpdateAsync(int id, ObraDto dto)
        {
            await PutJsonAsync($"api/obras/{id}", dto);
        }

        // POST api/obras/{obraId}/reportes/{reporteId}  (vincula un reporte a la obra, sin body)
        public async Task VincularReporteAsync(int obraId, int reporteId)
        {
            await PostSinRespuestaAsync($"api/obras/{obraId}/reportes/{reporteId}", null);
        }
    }
}
