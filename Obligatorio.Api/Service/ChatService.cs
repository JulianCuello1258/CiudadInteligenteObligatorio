using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;
using Obligatorio.Api.Repository;
using System.Text.Json;

namespace Obligatorio.Api.Service
{
    public class ChatService : IChatService
    {
        private readonly IChatRepository _repository;
        private readonly OpenRouterService _openRouter;
        private readonly ICatalogoRepository _catRepository;

        public ChatService(IChatRepository repository, OpenRouterService openRouter, ICatalogoRepository catRepository)
        {
            _repository = repository;
            _openRouter = openRouter;
            _catRepository = catRepository;
        }

        public async Task<MensajeDto> EnviarAsync(EnviarImagenDto request)
        {
            if (request.ConversacionId == Guid.Empty)
            {
                throw new ArgumentException("El ID de la conversación es inválido.");
            }

            var historial = await _repository.GetByConversacionAsync(request.ConversacionId);

            var mensajes = new List<MensajeDto>
            {
                new MensajeDto
                {
                    Rol = "system",
                    Contenido = "Eres el asistente de Ciudad Inteligente. Ayudas a los ciudadanos a describir problemas de la ciudad (baches, alumbrado, basura, etc.) de forma clara y breve. Respondes siempre en español."
                }
            };

            foreach (var m in historial.TakeLast(10))
            {
                mensajes.Add(new MensajeDto { Rol = m.Rol, Contenido = m.Contenido });
            }

            mensajes.Add(new MensajeDto { Rol = "user", Contenido = request.Mensaje });

            var respuesta = await _openRouter.PreguntarAsync(mensajes);

            await _repository.AddPairAsync(
                new BotAnalizadorImg
                {
                    ConversacionId = request.ConversacionId,
                    Rol = "user",
                    Contenido = request.Mensaje
                },
                new BotAnalizadorImg
                {
                    ConversacionId = request.ConversacionId,
                    Rol = "assistant",
                    Contenido = respuesta
                });

            return new MensajeDto { Rol = "assistant", Contenido = respuesta };
        }

        public async Task<List<MensajeDto>> ObtenerHistorialAsync(Guid id)
        {
            var historial = await _repository.GetByConversacionAsync(id);

            return historial
                .Select(m => new MensajeDto { Rol = m.Rol, Contenido = m.Contenido })
                .ToList();
        }





        // Validaciones y constantes para el análisis de imágenes
        private static readonly string[] TiposImagen = { "image/jpeg", "image/png", "image/webp" };
        private static readonly string[] Prioridades = { "Alta", "Media", "Baja" };

        public async Task<SugerenciaReporteDto> AnalizarImagenAsync(IFormFile imagen)
        {
            if (imagen == null || imagen.Length == 0)
                throw new ArgumentException("Debe enviar una imagen");
            if (imagen.Length > 2 * 1024 * 1024)
                throw new ArgumentException("La imagen no puede superar los 2 MB");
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
                "Analizá la foto de un problema de la ciudad.\n" +
                "Categorías y tipos disponibles:\n" + lista + "\n\n" +
                "Respondé SOLO con un JSON, sin texto extra ni ```, con este formato exacto:\n" +
                "{\"categoriaId\": 0, \"tipoProblemaId\": 0, \"descripcion\": \"...\", \"prioridad\": \"Alta|Media|Baja\"}\n" +
                "Usá solo ids de la lista. La descripción debe estar en español, ser clara y tener entre 10 y 300 caracteres.";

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

                sugerencia.Descripcion = ia.Descripcion?.Trim();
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
