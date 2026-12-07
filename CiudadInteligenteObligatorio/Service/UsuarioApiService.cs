using CiudadInteligenteObligatorio.DTOs;

namespace CiudadInteligenteObligatorio.Service
{
    // Gestión de usuarios (administrador). TODOS estos endpoints FALTAN en la API.
    public class UsuarioApiService : ApiBase
    {
        public UsuarioApiService(HttpClient http, SesionUsuario sesion) : base(http, sesion)
        {
        }

        // GET api/usuarios  o  GET api/usuarios?rol=Empleado
        public async Task<List<UsuarioReadDto>> GetAllAsync(string? rol = null)
        {
            var url = "api/usuarios";
            if (!string.IsNullOrWhiteSpace(rol))
            {
                url += $"?rol={Uri.EscapeDataString(rol)}";
            }
            return await GetJsonAsync<List<UsuarioReadDto>>(url);
        }

        // GET api/usuarios/{id}
        public async Task<UsuarioReadDto> GetByIdAsync(int id)
        {
            return await GetJsonAsync<UsuarioReadDto>($"api/usuarios/{id}");
        }

        // POST api/usuarios
        public async Task<UsuarioReadDto> CreateAsync(UsuarioCreateDto dto)
        {
            return await PostJsonAsync<UsuarioReadDto>("api/usuarios", dto);
        }

        // PUT api/usuarios/{id}
        public async Task UpdateAsync(int id, UsuarioUpdateDto dto)
        {
            await PutJsonAsync($"api/usuarios/{id}", dto);
        }
    }
}
