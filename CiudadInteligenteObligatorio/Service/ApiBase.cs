using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace CiudadInteligenteObligatorio.Service
{
    // Error que devuelve la API (400, 401, 403, 404, 409, 500...).
    // El Message ya viene listo para mostrarle al usuario.
    public class ApiException : Exception
    {
        public int Codigo { get; }

        public ApiException(int codigo, string mensaje) : base(mensaje)
        {
            Codigo = codigo;
        }
    }

    // Clase base de todos los servicios que llaman a la API.
    // Se encarga de 3 cosas para no repetirlas en cada servicio:
    //  1) mandar el token (Authorization: Bearer ...) si hay sesión
    //  2) revisar la respuesta y convertir los errores en ApiException
    //  3) leer el JSON de la respuesta
    public abstract class ApiBase
    {
        private readonly HttpClient _http;
        private readonly SesionUsuario _sesion;

        protected ApiBase(HttpClient http, SesionUsuario sesion)
        {
            _http = http;
            _sesion = sesion;
        }

        // Cada vez que un servicio usa "Http", se le pone el token actualizado
        protected HttpClient Http
        {
            get
            {
                if (_sesion.EstaLogueado)
                {
                    _http.DefaultRequestHeaders.Authorization =
                        new AuthenticationHeaderValue("Bearer", _sesion.Token);
                }
                else
                {
                    _http.DefaultRequestHeaders.Authorization = null;
                }
                return _http;
            }
        }

        // Si la respuesta no es 2xx, lanza ApiException con un mensaje entendible
        protected static async Task VerificarAsync(HttpResponseMessage response)
        {
            if (response.IsSuccessStatusCode)
            {
                return;
            }

            var codigo = (int)response.StatusCode;
            var texto = await response.Content.ReadAsStringAsync();

            // La API devuelve los errores como texto plano: BadRequest("mensaje"), Conflict("mensaje")
            // Si viene un JSON (ProblemDetails) o vacío, usamos un mensaje genérico
            var esTextoPlano = !string.IsNullOrWhiteSpace(texto) && !texto.TrimStart().StartsWith("{");

            string mensaje;
            if (esTextoPlano && codigo != 500)
            {
                mensaje = texto.Trim().Trim('"');
            }
            else
            {
                mensaje = codigo switch
                {
                    401 => "Tu sesión expiró o no iniciaste sesión. Volvé a entrar.",
                    403 => "No tenés permiso para hacer esto.",
                    404 => "No se encontró el dato (o la API todavía no tiene este endpoint).",
                    405 => "La API todavía no tiene este endpoint.",
                    500 => "Error interno del servidor.",
                    _ => $"La API rechazó la operación (código {codigo})."
                };
            }

            throw new ApiException(codigo, mensaje);
        }

        // Lee el JSON de una respuesta. Si viene vacía, devuelve un objeto nuevo
        protected static async Task<T> LeerAsync<T>(HttpResponseMessage response) where T : new()
        {
            if (response.Content.Headers.ContentLength == 0)
            {
                return new T();
            }
            return await response.Content.ReadFromJsonAsync<T>() ?? new T();
        }

        protected async Task<T> GetJsonAsync<T>(string url) where T : new()
        {
            var response = await Http.GetAsync(url);
            await VerificarAsync(response);
            return await LeerAsync<T>(response);
        }

        protected async Task<T> PostJsonAsync<T>(string url, object dto) where T : new()
        {
            var response = await Http.PostAsJsonAsync(url, dto);
            await VerificarAsync(response);
            return await LeerAsync<T>(response);
        }

        protected async Task PostSinRespuestaAsync(string url, object? dto)
        {
            var response = dto == null
                ? await Http.PostAsync(url, null)
                : await Http.PostAsJsonAsync(url, dto);
            await VerificarAsync(response);
        }

        protected async Task PutJsonAsync(string url, object dto)
        {
            var response = await Http.PutAsJsonAsync(url, dto);
            await VerificarAsync(response);
        }

        // Manda un formulario multipart (campos de texto + archivos)
        protected async Task PostMultipartAsync(string url, MultipartFormDataContent contenido)
        {
            var response = await Http.PostAsync(url, contenido);
            await VerificarAsync(response);
        }

        // Agrega las fotos al formulario, todas con el nombre de campo "fotos" (máximo 10 MB cada una)
        protected static void AgregarFotos(MultipartFormDataContent contenido, IEnumerable<Microsoft.AspNetCore.Components.Forms.IBrowserFile> fotos)
        {
            foreach (var foto in fotos)
            {
                var archivo = new StreamContent(foto.OpenReadStream(maxAllowedSize: 10 * 1024 * 1024));
                archivo.Headers.ContentType = new MediaTypeHeaderValue(
                    string.IsNullOrEmpty(foto.ContentType) ? "application/octet-stream" : foto.ContentType);
                contenido.Add(archivo, "fotos", foto.Name);
            }
        }
    }
}
