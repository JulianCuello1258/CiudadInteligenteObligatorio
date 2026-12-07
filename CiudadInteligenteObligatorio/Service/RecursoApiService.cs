using CiudadInteligenteObligatorio.DTOs;

namespace CiudadInteligenteObligatorio.Service
{
    // Recursos (vehículos, herramientas, etc.). TODOS estos endpoints FALTAN en la API.
    public class RecursoApiService : ApiBase
    {
        public RecursoApiService(HttpClient http, SesionUsuario sesion) : base(http, sesion)
        {
        }

        // GET api/recursos  o  GET api/recursos?estado=Disponible
        public async Task<List<RecursoDto>> GetAllAsync(string? estado = null)
        {
            var url = "api/recursos";
            if (!string.IsNullOrWhiteSpace(estado))
            {
                url += $"?estado={Uri.EscapeDataString(estado)}";
            }
            return await GetJsonAsync<List<RecursoDto>>(url);
        }

        // GET api/recursos/{id}
        public async Task<RecursoDto> GetByIdAsync(int id)
        {
            return await GetJsonAsync<RecursoDto>($"api/recursos/{id}");
        }

        // POST api/recursos
        public async Task<RecursoDto> CreateAsync(RecursoDto dto)
        {
            return await PostJsonAsync<RecursoDto>("api/recursos", dto);
        }

        // PUT api/recursos/{id}
        public async Task UpdateAsync(int id, RecursoDto dto)
        {
            await PutJsonAsync($"api/recursos/{id}", dto);
        }
    }
}
