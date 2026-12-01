using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ReportesController : ControllerBase
    {
        private readonly IReporteService _service;

        public ReportesController(IReporteService service)
        {
            _service = service;
        }

        [HttpGet("buscar")]
        public async Task<IActionResult> Buscar(
            [FromQuery] int? categoriaId = null,
            [FromQuery] int? barrioId = null,
            [FromQuery] int? autorId = null,
            [FromQuery] DateTime? fechaDesde = null,
            [FromQuery] DateTime? fechaHasta = null,
            [FromQuery] string? estado = null,
            [FromQuery] string? prioridad = null,
            [FromQuery] int pagina = 1,
            [FromQuery] int tamanio = 10)
        {
            try
            {
                var resultado = await _service.BuscarAsync(
                    categoriaId,
                    barrioId,
                    autorId,
                    pagina,
                    tamanio,
                    estado,
                    prioridad,
                    fechaDesde,
                    fechaHasta
                );

                return Ok(resultado);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ReporteReadDto>> GetById(int id)
        {
            try
            {
                var reporte = await _service.GetByIdAsync(id);
                return Ok(reporte);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "Error interno del servidor");
            }
        }

        [HttpPost]
        public async Task<ActionResult<ReporteReadDto>> Post(
            [FromBody] ReporteCreateDto dto)
        {
            try
            {
                var reporte = await _service.CreateAsync(dto);

                return Created(
                    $"/api/reportes/{reporte.Id}",
                    reporte
                );
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
