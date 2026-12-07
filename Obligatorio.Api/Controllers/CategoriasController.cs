using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class CategoriasController : ControllerBase
    {
        private readonly ICatalogoService _service;

        public CategoriasController(ICatalogoService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<List<CategoriaReadDto>>> GetAll()
        {
            try
            {
                var categorias = await _service.GetCategoriasAsync();
                return Ok(categorias);
            }
            catch (Exception)
            {
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
