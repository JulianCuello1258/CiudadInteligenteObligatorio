using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;
using System.Text.Json;

namespace Obligatorio.Api.Service
{
    public class ChatService : IChatService
    {
        private readonly OpenRouterService _openRouter;
        private readonly ICatalogoRepository _catRepository;

        public ChatService(OpenRouterService openRouter, ICatalogoRepository catRepository)
        {
            _openRouter = openRouter;
            _catRepository = catRepository;
        }

        // Validaciones y constantes para el análisis de imágenes
        private static readonly string[] TiposImagen = { "image/jpeg", "image/png", "image/webp" };
        private static readonly string[] Prioridades = { "Alta", "Media", "Baja" };

        public async Task<SugerenciaReporteDto> AnalizarImagenAsync(IFormFile imagen)
        {
            if (imagen == null || imagen.Length == 0)
                throw new ArgumentException("Debe enviar una imagen");
            if (imagen.Length > 10 * 1024 * 1024)
                throw new ArgumentException("La imagen no puede superar los 10 MB");
            if (!TiposImagen.Contains(imagen.ContentType))
                throw new ArgumentException("Formato no válido. Use JPG, PNG o WEBP");

            // Imagen -> base64
            using var ms = new MemoryStream();
            await imagen.CopyToAsync(ms);
            var dataUrl = $"data:{imagen.ContentType};base64,{Convert.ToBase64String(ms.ToArray())}";

            // Catálogos reales de la base, para que la IA elija ids que existen
            var categorias = await _catRepository.GetCategoriasAsync();
            var lista = string.Join("\n", categorias.Select(c =>
                $"Categoría {c.Id} ({c.Nombre}) - tipos: " +
                string.Join(", ", c.Tipos.Select(t => $"{t.Id}={t.Nombre}"))));

            var prompt =
                "Analiza la foto de un problema de la ciudad.\n" +
                "Categorías y tipos disponibles:\n" + lista + "\n\n" +
                "Responde SOLO con un JSON, sin texto extra ni ```, con este formato exacto:\n" +
                "{\"categoriaId\": 0, \"tipoProblemaId\": 0, \"descripcion\": \"...\", \"prioridad\": \"Alta|Media|Baja\"}\n" +
                "Usa solo ids de la lista. La descripción debe estar en español, ser clara y tener entre 10 y 300 caracteres.";

            // Llamar a la IA
            var respuesta = await _openRouter.AnalizarImagenAsync(prompt, dataUrl);

            // Parsear y validar lo que dijo
            return ParsearSugerencia(respuesta, categorias);
        }

        private static SugerenciaReporteDto ParsearSugerencia(string respuesta, List<Categoria> categorias)
        {
            var sugerencia = new SugerenciaReporteDto();

            // La IA a veces envuelve el JSON en ```json ... ```: nos quedamos con lo que va entre llaves
            var inicio = respuesta.IndexOf('{');
            var fin = respuesta.LastIndexOf('}');
            if (inicio < 0 || fin <= inicio) return sugerencia;

            try
            {
                // Acepta "2" o 2 en los ids, porque algunos modelos devuelven números como texto
                var opciones = new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true,
                    NumberHandling = System.Text.Json.Serialization.JsonNumberHandling.AllowReadingFromString
                };
                var ia = JsonSerializer.Deserialize<SugerenciaReporteDto>(
                    respuesta.Substring(inicio, fin - inicio + 1), opciones);
                if (ia == null) return sugerencia;

                // El tipo tiene que existir y pertenecer a la categoría
                var categoria = categorias.FirstOrDefault(c => c.Id == ia.CategoriaId);
                if (categoria != null)
                {
                    sugerencia.CategoriaId = categoria.Id;
                    if (categoria.Tipos.Any(t => t.Id == ia.TipoProblemaId))
                        sugerencia.TipoProblemaId = ia.TipoProblemaId;
                }

                // Misma regla que el formulario (10 a 300 caracteres): si es muy corta no se sugiere,
                // si es muy larga se recorta para que el ciudadano la pueda enviar
                var descripcion = ia.Descripcion?.Trim();
                if (descripcion != null && descripcion.Length >= 10)
                    sugerencia.Descripcion = descripcion.Length > 300 ? descripcion[..300].TrimEnd() : descripcion;
                if (Prioridades.Contains(ia.Prioridad))
                    sugerencia.Prioridad = ia.Prioridad;
            }
            catch (JsonException)
            {
                // JSON mal formado: devolvemos la sugerencia vacía y el ciudadano completa a mano
            }

            return sugerencia;
        }
    }
}
