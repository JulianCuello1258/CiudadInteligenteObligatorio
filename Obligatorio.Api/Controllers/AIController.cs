using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Route("api/AI")]
    public class AIController : ControllerBase
    {
        private readonly IChatService _service;

        public AIController(IChatService service)
        {
            _service = service;
        }

        [HttpPost("enviar")]
        public async Task<IActionResult> Enviar(EnviarImagenDto request)
        {
            try
            {
                return Ok(await _service.EnviarAsync(request));
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (HttpRequestException)
            {
                return StatusCode(502, "Error de IA");
            }
        }

        [HttpGet("historial/{id}")]
        public async Task<IActionResult> Historial(Guid id)
        {
            return Ok(await _service.ObtenerHistorialAsync(id));
        }



        // IA Analizadora de imágenes
        [HttpPost("analizar-imagen")]
        public async Task<ActionResult<SugerenciaReporteDto>> AnalizarImagen([FromForm] IFormFile imagen)
        {
            try
            {
                var sugerencia = await _service.AnalizarImagenAsync(imagen);
                return Ok(sugerencia);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (HttpRequestException ex)
            {
                // TEMPORAL: mientras probamos mostramos el detalle. Después volver a "Error de IA"
                return StatusCode(502, "Error de IA: " + ex.Message);
            }
            catch (Exception ex)
            {
                // TEMPORAL: se imprime en la consola de la API para ver qué falló
                Console.WriteLine(ex);
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
