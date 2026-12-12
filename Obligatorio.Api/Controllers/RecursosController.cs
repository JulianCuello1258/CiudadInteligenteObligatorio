using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Authorize(Roles = "Administrador")]
    [Route("api/[controller]")]
    public class RecursosController : ControllerBase
    {
        private readonly IRecursoService _service;

        public RecursosController(IRecursoService service)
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
        public async Task<ActionResult<List<RecursoReadDto>>> GetAll(
            [FromQuery] string? estado = null)
        {
            try
            {
                var recursos = await _service.GetAllAsync(estado);
                return Ok(recursos);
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

        [HttpGet("{id}")]
        public async Task<ActionResult<RecursoReadDto>> GetById(int id)
        {
            try
            {
                var recurso = await _service.GetByIdAsync(id);
                return Ok(recurso);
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
        public async Task<ActionResult<RecursoReadDto>> Post(
            [FromBody] RecursoCreateDto dto)
        {
            try
            {
                var recurso = await _service.CreateAsync(dto, UsuarioActualId);

                return Created(
                    $"/api/recursos/{recurso.Id}",
                    recurso
                );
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
        public async Task<IActionResult> Put(
            int id,
            [FromBody] RecursoUpdateDto dto)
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
