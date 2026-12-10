using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Authorize(Roles = "Administrador")]
    [Route("api/[controller]")]
    public class EstadisticasController : ControllerBase
    {
        private readonly IEstadisticaService _service;

        public EstadisticasController(IEstadisticaService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<EstadisticasDto>> Get(
            [FromQuery] DateOnly? fechaDesde = null,
            [FromQuery] DateOnly? fechaHasta = null)
        {
            try
            {
                var estadisticas = await _service.ObtenerAsync(fechaDesde, fechaHasta);
                return Ok(estadisticas);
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
