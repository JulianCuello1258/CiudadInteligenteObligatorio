using Obligatorio.Api.DTOs;
using System.Net.Http.Headers;
using System.Text.Json;

namespace Obligatorio.Api.Service
{
    // Análisis de imágenes con respaldo:
    //   1) Principal: Gemini (Google AI Studio), clave GEMINI_API_KEY en el .env
    //   2) Respaldo:  nvidia/nemotron-3.5-super-vl:free por OpenRouter, clave AI_OBLIGATORIO
    // Si Gemini falla (límite diario 429, clave faltante, modelo inexistente, caída), se usa OpenRouter.
    public class OpenRouterService
    {
        private const string UrlGemini = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
        private const string ModeloGeminiPorDefecto = "gemini-3.5-flash-lite";

        private const string UrlOpenRouter = "https://openrouter.ai/api/v1/chat/completions";
        private const string ModeloOpenRouter = "nvidia/nemotron-3.5-super-vl:free";

        private readonly HttpClient _httpClient;
        private readonly IConfiguration _config;

        public OpenRouterService(HttpClient httpClient, IConfiguration config)
        {
            _httpClient = httpClient;
            _config = config;
        }

        public async Task<string> AnalizarImagenAsync(string prompt, string imagenDataUrl)
        {
            // Instrucción de sistema (presentación de IA): qué rol cumple el modelo y qué no tiene que hacer
            var mensajes = new object[]
            {
                new
                {
                    role = "system",
                    content = "Eres el asistente de reportes de Colonia Ciudad Inteligente. Solo describes problemas de la vía pública " +
                              "que se ven en la foto y respondes únicamente con el JSON pedido. No inventes datos que no se vean."
                },
                new
                {
                    role = "user",
                    content = new object[]
                    {
                        new { type = "text", text = prompt },
                        new { type = "image_url", image_url = new { url = imagenDataUrl } }
                    }
                }
            };

            return await EnviarConRespaldoAsync(mensajes);
        }

        // Prueba Gemini y, si no responde bien, OpenRouter. Si fallan los dos, lanza HttpRequestException con ambos errores.
        private async Task<string> EnviarConRespaldoAsync(object mensajes)
        {
            string errorGemini;

            var claveGemini = _config["GEMINI_API_KEY"];
            if (string.IsNullOrWhiteSpace(claveGemini))
            {
                errorGemini = "falta GEMINI_API_KEY en el .env";
            }
            else
            {
                var modeloGemini = _config["GEMINI_MODEL"];
                if (string.IsNullOrWhiteSpace(modeloGemini))
                {
                    modeloGemini = ModeloGeminiPorDefecto;
                }

                var (ok, resultado) = await EnviarAsync(UrlGemini, claveGemini, modeloGemini, mensajes);
                if (ok)
                {
                    return resultado;
                }

                errorGemini = resultado;
            }


            var (okRespaldo, resultadoRespaldo) = await EnviarAsync(UrlOpenRouter, _config["AI_OBLIGATORIO"], ModeloOpenRouter, mensajes);
            if (okRespaldo)
            {
                return resultadoRespaldo;
            }

            throw new HttpRequestException($"Gemini: {errorGemini} | OpenRouter: {resultadoRespaldo}");
        }

        // Devuelve (true, texto) si salió bien, o (false, descripción del error).
        private async Task<(bool Ok, string Resultado)> EnviarAsync(string url, string? clave, string modelo, object mensajes)
        {
            if (string.IsNullOrWhiteSpace(clave))
            {
                return (false, "falta la clave");
            }

            try
            {
                // La clave va en cada pedido (no en DefaultRequestHeaders) porque cada proveedor usa una distinta
                using var pedido = new HttpRequestMessage(HttpMethod.Post, url)
                {
                    // Temperatura baja (respuesta estable) y tope de tokens (costo y tiempo acotados)
                    Content = JsonContent.Create(new { model = modelo, messages = mensajes, temperature = 0.2, max_tokens = 500 })
                };
                pedido.Headers.Authorization = new AuthenticationHeaderValue("Bearer", clave);

                using var response = await _httpClient.SendAsync(pedido);
                var json = await response.Content.ReadAsStringAsync();

                // 401 clave, 404 modelo, 429 límite: devolvemos el mensaje real del proveedor
                if (!response.IsSuccessStatusCode)
                {
                    return (false, $"{(int)response.StatusCode}: {json}");
                }

                return (true, LeerContenido(json));
            }
            catch (Exception ex)
            {
                return (false, ex.Message);
            }
        }

        private static string LeerContenido(string json)
        {
            using var documento = JsonDocument.Parse(json);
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
