using Obligatorio.Api.DTOs;
using System.Net.Http.Headers;
using System.Text.Json;

namespace Obligatorio.Api.Service
{
    public class OpenRouterService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _config;

        public OpenRouterService(HttpClient httpClient, IConfiguration config)
        {
            _httpClient = httpClient;
            _config = config;
        }

        public async Task<string> PreguntarAsync(List<MensajeDto> mensajes)
        {
            var key = _config["AI_OBLIGATORIO"];

            _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", key);

            var body = new
            {
                model = "nvidia/nemotron-3.5-super-vl:free",
                messages = mensajes
            };

            var response = await _httpClient.PostAsJsonAsync("https://openrouter.ai/api/v1/chat/completions", body);

            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadAsStringAsync();
            var documento = JsonDocument.Parse(json);

            return documento.RootElement.GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString() ?? string.Empty;
        }

        public async Task<string> AnalizarImagenAsync(string prompt, string imagenDataUrl)
        {
            var key = _config["AI_OBLIGATORIO"];
            _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", key);

            var body = new
            {
                model = "nvidia/nemotron-3.5-super-vl:free",
                messages = new[]
                {
                    new
                    {
                        role = "user",
                        content = new object[]
                        {
                            new { type = "text", text = prompt },
                            new { type = "image_url", image_url = new { url = imagenDataUrl } }
                        }
                    }
                }
            };

            var response = await _httpClient.PostAsJsonAsync("https://openrouter.ai/api/v1/chat/completions", body);
            var json = await response.Content.ReadAsStringAsync();

            // Si OpenRouter responde error (401 clave, 404 modelo, 429 límite), mostramos su mensaje real
            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException($"OpenRouter respondió {(int)response.StatusCode}: {json}");
            }

            var documento = JsonDocument.Parse(json);
            var mensaje = documento.RootElement.GetProperty("choices")[0].GetProperty("message");

            // El contenido puede venir como texto, o (según el proveedor) como lista de partes
            if (!mensaje.TryGetProperty("content", out var contenido) || contenido.ValueKind == JsonValueKind.Null)
            {
                return string.Empty;
            }

            if (contenido.ValueKind == JsonValueKind.Array)
            {
                return string.Concat(contenido.EnumerateArray()
                    .Where(p => p.TryGetProperty("text", out _))
                    .Select(p => p.GetProperty("text").GetString()));
            }

            return contenido.GetString() ?? string.Empty;
        }
    }
}
