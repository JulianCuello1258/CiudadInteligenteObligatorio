using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/AI")]
    public class AIController : ControllerBase
    {
        private readonly IChatService _service;

        public AIController(IChatService service)
        {
            _service = service;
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
            catch (HttpRequestException)
            {
                return StatusCode(502, "Error de IA");
            }
            catch (Exception)
            {
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
