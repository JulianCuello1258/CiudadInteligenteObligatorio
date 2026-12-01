using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BarriosController : ControllerBase
    {
        private readonly ICatalogoService _service;

        public BarriosController(ICatalogoService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<List<CatalogoReadDto>>> GetAll()
        {
            try
            {
                var barrios = await _service.GetBarriosAsync();
                return Ok(barrios);
            }
            catch (Exception)
            {
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
