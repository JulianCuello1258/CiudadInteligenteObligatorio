using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Authorize(Roles = "Administrador")]
    [Route("api/[controller]")]
    public class ObrasController : ControllerBase
    {
        private readonly IObraService _service;

        public ObrasController(IObraService service)
        {
            _service = service;
        }

        private int UsuarioActualId
        {
            get
            {
                var valor = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
                return int.TryParse(valor, out var id) ? id : 0;
            }
        }

        [HttpGet]
        public async Task<ActionResult<List<ObraReadDto>>> GetAll()
        {
            try
            {
                var obras = await _service.GetAllAsync();
                return Ok(obras);
            }
            catch (Exception)
            {
                return StatusCode(500, "Error interno del servidor");
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ObraReadDto>> GetById(int id)
        {
            try
            {
                var obra = await _service.GetByIdAsync(id);
                return Ok(obra);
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
        public async Task<ActionResult<ObraReadDto>> Post([FromBody] ObraCreateDto dto)
        {
            try
            {
                var obra = await _service.CreateAsync(dto, UsuarioActualId);
                return Created($"/api/obras/{obra.Id}", obra);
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

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, [FromBody] ObraUpdateDto dto)
        {
            try
            {
                await _service.UpdateAsync(id, dto, UsuarioActualId);
                return NoContent();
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

        [HttpPost("{obraId}/reportes/{reporteId}")]
        public async Task<IActionResult> VincularReporte(int obraId, int reporteId)
        {
            try
            {
                await _service.VincularReporteAsync(obraId, reporteId, UsuarioActualId);
                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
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
