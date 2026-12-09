using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Authorize(Roles = "Administrador")]
    [Route("api/[controller]")]
    public class AuditoriaController : ControllerBase
    {
        private readonly IAuditoriaService _service;

        public AuditoriaController(IAuditoriaService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<PaginaAuditoria>> Buscar(
            [FromQuery] int pagina = 1,
            [FromQuery] int tamanio = 20,
            [FromQuery] string? cosa = null,
            [FromQuery] int? cosaId = null)
        {
            try
            {
                var resultado = await _service.BuscarAsync(pagina, tamanio, cosa, cosaId);
                return Ok(resultado);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
