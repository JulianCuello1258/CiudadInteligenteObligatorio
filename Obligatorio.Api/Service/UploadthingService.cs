using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json.Nodes;

namespace Obligatorio.Api.Service
{
    public class UploadthingService
    {
        public const int MaxFotosPorEnvio = 5;
        public const long MaxTamanioFoto = 5 * 1024 * 1024;

        private readonly HttpClient _http;
        private readonly IConfiguration _config;

        public UploadthingService(
            HttpClient http,
            IConfiguration config)
        {
            _http = http;
            _config = config;
        }

        private (string ApiKey, string AppId) ObtenerCredenciales()
        {
            var token = _config["UPLOADTHING_TOKEN"];
            if (string.IsNullOrWhiteSpace(token))
            {
                throw new InvalidOperationException("No se configuró UPLOADTHING_TOKEN en el entorno.");
            }

            try
            {
                var json = Encoding.UTF8.GetString(Convert.FromBase64String(token));
                var datos = JsonNode.Parse(json)!;
                var apiKey = datos["apiKey"]?.ToString();
                var appId = datos["appId"]?.ToString();

                if (string.IsNullOrWhiteSpace(apiKey) || string.IsNullOrWhiteSpace(appId))
                {
                    throw new InvalidOperationException("El token UPLOADTHING_TOKEN no es válido.");
                }

                return (apiKey, appId);
            }
            catch (FormatException)
            {
                throw new InvalidOperationException("El token UPLOADTHING_TOKEN no tiene formato base64 válido.");
            }
        }

        public static void ValidarFotos(IReadOnlyCollection<IFormFile>? fotos, bool obligatorias, string mensajeFaltante = "Debe seleccionar al menos una foto.")
        {
            if (fotos == null || fotos.Count == 0)
            {
                if (obligatorias)
                {
                    throw new ArgumentException(mensajeFaltante);
                }
                return;
            }

            if (fotos.Count > MaxFotosPorEnvio)
            {
                throw new ArgumentException($"Solo se permiten hasta {MaxFotosPorEnvio} fotos por envío.");
            }

            foreach (var file in fotos)
            {
                if (file.Length == 0)
                {
                    throw new ArgumentException($"{file.FileName}: la imagen está vacía.");
                }

                if (file.Length > MaxTamanioFoto)
                {
                    throw new ArgumentException($"{file.FileName}: la imagen no puede superar los 5 MB.");
                }

                if (!string.IsNullOrEmpty(file.ContentType) && !file.ContentType.StartsWith("image/"))
                {
                    throw new ArgumentException($"{file.FileName}: solo se permiten imágenes.");
                }
            }
        }

        public async Task<List<(string Url, string Key)>> SubirVariasAsync(IEnumerable<IFormFile>? fotos)
        {
            var subidas = new List<(string Url, string Key)>();
            if (fotos == null)
            {
                return subidas;
            }

            foreach (var file in fotos)
            {
                using var stream = file.OpenReadStream();
                var tipo = string.IsNullOrEmpty(file.ContentType) ? "application/octet-stream" : file.ContentType;
                var resultado = await UploadAsync(stream, file.FileName, tipo, file.Length);
                subidas.Add(resultado);
            }

            return subidas;
        }

        public async Task<(string Url, string Key)> UploadAsync(
            Stream archivo,
            string nombre,
            string tipo,
            long tamaño)
        {
            var (apiKey, appId) = ObtenerCredenciales();

            var datos = new
            {
                fileName = nombre,
                fileType = tipo,
                fileSize = tamaño,
                acl = "public-read"
            };

            using var request = new HttpRequestMessage(
                HttpMethod.Post,
                "https://api.uploadthing.com/v7/prepareUpload");

            request.Headers.Add("x-uploadthing-api-key", apiKey);
            request.Content = JsonContent.Create(datos);

            using var respuesta = await _http.SendAsync(request);
            respuesta.EnsureSuccessStatusCode();

            var resultado = await respuesta.Content
                .ReadFromJsonAsync<JsonNode>();

            var urlSubida = resultado!["url"]!.ToString();

            using var formulario = new MultipartFormDataContent();
            using var contenido = new StreamContent(archivo);

            contenido.Headers.ContentType = new MediaTypeHeaderValue(tipo);

            formulario.Add(contenido, "file", nombre);

            using var subida = await _http.PutAsync(
                urlSubida, formulario);

            subida.EnsureSuccessStatusCode();

            var key = new Uri(urlSubida)
                .AbsolutePath.Trim('/').Split('/').Last();

            return ($"https://{appId}.ufs.sh/f/{key}", key);
        }
    }
}
