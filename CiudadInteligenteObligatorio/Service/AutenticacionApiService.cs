using System.Net;
using System.Net.Http.Json;
using CiudadInteligenteObligatorio.DTOs;

namespace CiudadInteligenteObligatorio.Service
{
    // Login, registro y código del administrador. No hereda de ApiBase porque aquí todavía no hay token.
    public class AutenticacionApiService
    {
        private readonly HttpClient _http;

        public AutenticacionApiService(HttpClient http)
        {
            _http = http;
        }

        // POST api/auth/login. Devuelve null si el email o la contraseña son incorrectos.
        // Si el usuario está inactivo la API responde 403 con el motivo (se muestra tal cual).
        // Si es Administrador, la respuesta viene con RequiereCodigo = true y sin token.
        public async Task<LoginRespuesta?> LoginAsync(LoginModel modelo)
        {
            var response = await _http.PostAsJsonAsync("api/auth/login",
                new { email = modelo.Email, password = modelo.Password });

            if (response.StatusCode == HttpStatusCode.Unauthorized)
                return null;

            await VerificarAsync(response);
            return await response.Content.ReadFromJsonAsync<LoginRespuesta>();
        }

        // POST api/auth/register. Devuelve false si el email ya está registrado
        public async Task<bool> RegistrarAsync(RegistroModel modelo)
        {
            var response = await _http.PostAsJsonAsync("api/auth/register",
                new { nombre = modelo.Nombre, email = modelo.Email, password = modelo.Password });

            if (response.StatusCode == HttpStatusCode.Conflict)
                return false;

            await VerificarAsync(response);
            return true;
        }

        // POST api/auth/verificar (FALTA en la API). Segundo paso del login del administrador:
        // valida el código de un solo uso que llegó al correo y devuelve el token.
        // Devuelve null si el código es incorrecto o venció.
        public async Task<LoginRespuesta?> VerificarCodigoAsync(VerificarCodigoModel modelo)
        {
            var response = await _http.PostAsJsonAsync("api/auth/verificar",
                new { email = modelo.Email, codigo = modelo.Codigo });

            if (response.StatusCode == HttpStatusCode.BadRequest || response.StatusCode == HttpStatusCode.Unauthorized)
                return null;

            await VerificarAsync(response);
            return await response.Content.ReadFromJsonAsync<LoginRespuesta>();
        }

        // Si la API respondió con error, lanza ApiException con la causa real
        private static async Task VerificarAsync(HttpResponseMessage response)
        {
            if (response.IsSuccessStatusCode)
            {
                return;
            }

            var codigo = (int)response.StatusCode;
            var texto = await response.Content.ReadAsStringAsync();
            var esTextoPlano = !string.IsNullOrWhiteSpace(texto) && !texto.TrimStart().StartsWith("{");

            string mensaje;
            if (esTextoPlano && codigo != 500)
            {
                mensaje = texto.Trim().Trim('"');
            }
            else if (codigo == 400)
            {
                mensaje = "La API rechazó los datos (la contraseña tiene que tener al menos 8 caracteres y el correo tiene que ser válido).";
            }
            else if (codigo == 500)
            {
                mensaje = "Error interno de la API. Lo más probable: falta aplicar la migración (Update-Database) o la base de datos no está corriendo.";
            }
            else
            {
                mensaje = $"La API respondió con código {codigo}.";
            }

            throw new ApiException(codigo, mensaje);
        }
    }
}
