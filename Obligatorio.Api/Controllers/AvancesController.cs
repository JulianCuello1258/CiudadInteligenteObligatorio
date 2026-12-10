using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Authorize(Roles = "Empleado,Administrador")]
    [Route("api/reportes/{reporteId}/avances")]
    public class AvancesController : ControllerBase
    {
        private readonly IAvanceService _service;

        public AvancesController(IAvanceService service)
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

        [HttpPost]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult<AvanceReadDto>> Post(
            int reporteId,
            [FromForm] AvanceCreateDto dto,
            [FromForm] List<IFormFile>? fotos)
        {
            try
            {
                var avance = await _service.AgregarAsync(reporteId, UsuarioActualId, dto, fotos);
                return Ok(avance);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(ex.Message);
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
