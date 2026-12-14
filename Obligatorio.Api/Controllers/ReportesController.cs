using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Service;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Obligatorio.Api.Filters;
using System.Security.Claims;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Authorize]
    [Route("api/[controller]")]
    public class ReportesController : ControllerBase
    {
        private readonly IReporteService _service;
        private readonly IAsignacionService _asignacionService;
        private readonly UploadthingService _uploadService;

        public ReportesController(
            IReporteService service,
            IAsignacionService asignacionService,
            UploadthingService uploadService)
        {
            _service = service;
            _asignacionService = asignacionService;
            _uploadService = uploadService;
        }
        private int UsuarioActualId
        {
            get
            {
                var valor = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
                return int.TryParse(valor, out var id) ? id : 0;
            }
        }



        private bool Administrador => User.IsInRole("Administrador");

        [HttpGet("buscar")]
        public async Task<IActionResult> Buscar(
            [FromQuery] int? categoriaId = null,
            [FromQuery] int? autorId = null,
            [FromQuery] int? empleadoId = null,
            [FromQuery] DateTime? fechaDesde = null,
            [FromQuery] DateTime? fechaHasta = null,
            [FromQuery] string? estado = null,
            [FromQuery] string? prioridad = null,
            [FromQuery] string? ordenarPor = "fecha",
            [FromQuery] bool descendente = true,
            [FromQuery] int pagina = 1,
            [FromQuery] int tamanio = 10)
        {
            try
            {
                var resultado = await _service.BuscarAsync(
                    categoriaId,
                    autorId,
                    empleadoId,
                    pagina,
                    tamanio,
                    estado,
                    prioridad,
                    fechaDesde,
                    fechaHasta,
                    ordenarPor,
                    descendente,
                    UsuarioActualId,
                    Administrador
                );

                return Ok(resultado);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(500, "Error interno del servidor");
            }
        }




        [HttpGet("{id}")]
        public async Task<ActionResult<ReporteReadDto>> GetById(int id)
        {
            try
            {
                var reporte = await _service.GetByIdAsync(id, UsuarioActualId, Administrador);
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




        // Crean reportes los ciudadanos y empleados
        [HttpPost]
        [Idempotente]
        [AvisarReporteNuevo]
        [Authorize(Roles = "Ciudadano, Empleado")]
        public async Task<ActionResult<ReporteReadDto>> Post(
            [FromBody] ReporteCreateDto dto)
        {
            try
            {
                // El autor sale del token, no del body
                var reporte = await _service.CreateAsync(dto, UsuarioActualId);

                return Created(
                    $"/api/reportes/{reporte.Id}",
                    reporte
                );
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, ex.Message);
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

        // Varias fotos (campo "fotos"): hasta 5 por reporte, de 10 MB cada una, en cualquier formato de imagen.
        // Quedan "sin verificar" hasta que las revisa un administrador.
        [HttpPost("{id}/fotos")]
        [Idempotente]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(60 * 1024 * 1024)] // 5 fotos de 10 MB pasan el límite por defecto de Kestrel (30 MB)
        public async Task<IActionResult> UploadFotos(int id, [FromForm] List<IFormFile> fotos)
        {
            try
            {
                await _service.ValidarAltaFotosAsync(id, UsuarioActualId, Administrador, fotos?.Count ?? 0);

                foreach (var file in fotos!)
                {
                    if (file.Length == 0)
                    {
                        return BadRequest($"{file.FileName}: la imagen está vacía.");
                    }

                    if (file.Length > ReporteService.MaxTamanioFoto)
                    {
                        return BadRequest(
                            $"{file.FileName}: la imagen no puede superar los 10 MB.");
                    }

                    if (!string.IsNullOrEmpty(file.ContentType) && !file.ContentType.StartsWith("image/"))
                    {
                        return BadRequest(
                            $"{file.FileName}: solo se permiten imágenes.");
                    }
                }

                var subidas = new List<(string Url, string Key)>();

                foreach (var file in fotos)
                {
                    using var stream = file.OpenReadStream();

                    var tipo = string.IsNullOrEmpty(file.ContentType) ? "application/octet-stream" : file.ContentType;

                    var resultado = await _uploadService.UploadAsync(
                        stream,
                        file.FileName,
                        tipo,
                        file.Length
                    );

                    subidas.Add(resultado);
                }

                await _service.AgregarFotosAsync(id, UsuarioActualId, subidas);

                return Ok(new
                {
                    Message = "Fotos subidas correctamente",
                    Urls = subidas.Select(s => s.Url).ToList()
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(ex.Message);
            }
            catch (Exception)
            {
                return StatusCode(
                    500,
                    "Error al subir las fotos.");
            }
        }

        [HttpPost("{id}/fotos/{fotoId}/verificacion")]
        [Authorize(Roles = "Administrador")]
        public async Task<IActionResult> VerificarFoto(int id, int fotoId)
        {
            try
            {
                await _service.VerificarFotoAsync(id, fotoId);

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

        [HttpPost("{id}/verificacion")]
        [AvisarCambios]
        [Authorize(Roles = "Administrador")]
        public async Task<IActionResult> Verificar(
            int id,
            [FromBody] VerificacionDto dto)
        {
            try
            {
                await _service.VerificarAsync(id, UsuarioActualId, dto);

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

        [HttpPost("{id}/respuestas")]
        [Authorize(Roles = "Administrador")]
        public async Task<IActionResult> Responder(
            int id,
            [FromBody] RespuestaCreateDto dto)
        {
            try
            {
                await _service.ResponderAsync(id, UsuarioActualId, dto);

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

        [HttpPut("{id}/estado")]
        [AvisarCambios]
        [Authorize(Roles = "Administrador,Empleado")]
        public async Task<IActionResult> CambiarEstado(
            int id,
            [FromBody] CambioEstadoDto dto)
        {
            try
            {
                await _service.CambiarEstadoAsync(id, UsuarioActualId, Administrador, dto);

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
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, ex.Message);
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

        [HttpPost("{id}/duplicado")]
        [AvisarCambios]
        [Authorize(Roles = "Administrador")]
        public async Task<IActionResult> Duplicado(
            int id,
            [FromBody] DuplicadoDto dto)
        {
            try
            {
                await _service.DuplicadoAsync(id, UsuarioActualId, dto);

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

        [HttpPost("{id}/asignacion")]
        [AvisarCambios]
        [Authorize(Roles = "Administrador")]
        public async Task<IActionResult> Asignar(
            int id,
            [FromBody] AsignacionCreateDto dto)
        {
            try
            {
                await _asignacionService.AsignarAsync(id, UsuarioActualId, dto);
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

        [HttpPost("{id}/solucion")]
        [AvisarCambios]
        [Authorize(Roles = "Empleado, Administrador")]
        [Consumes("multipart/form-data")]
        [DisableRequestSizeLimit]
        public async Task<IActionResult> MarcarSolucionado(
            int id,
            [FromForm] bool? resultadoEsperado,
            [FromForm] string? comentario,
            [FromForm] List<IFormFile> fotos)
        {
            try
            {
                await _service.ValidarSolucionAsync(id, UsuarioActualId, Administrador, resultadoEsperado, comentario, fotos?.Count ?? 0);

                foreach (var file in fotos!)
                {
                    if (file.Length == 0)
                    {
                        return BadRequest($"{file.FileName}: la imagen está vacía.");
                    }

                    if (file.Length > ReporteService.MaxTamanioFoto)
                    {
                        return BadRequest(
                            $"{file.FileName}: la imagen no puede superar los 10 MB.");
                    }

                    if (!string.IsNullOrEmpty(file.ContentType) && !file.ContentType.StartsWith("image/"))
                    {
                        return BadRequest(
                            $"{file.FileName}: solo se permiten imágenes.");
                    }
                }

                var subidas = new List<(string Url, string Key)>();

                foreach (var file in fotos)
                {
                    using var stream = file.OpenReadStream();

                    var tipo = string.IsNullOrEmpty(file.ContentType) ? "application/octet-stream" : file.ContentType;

                    var resultado = await _uploadService.UploadAsync(
                        stream,
                        file.FileName,
                        tipo,
                        file.Length
                    );

                    subidas.Add(resultado);
                }

                await _service.MarcarSolucionadoAsync(id, UsuarioActualId, resultadoEsperado!.Value, comentario, subidas);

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
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, ex.Message);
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

        [HttpPost("{id}/confirmacion")]
        [AvisarCambios]
        public async Task<IActionResult> ConfirmarSolucion(
            int id,
            [FromBody] ConfirmacionSolucionDto dto)
        {
            try
            {
                await _service.ConfirmarSolucionAsync(id, UsuarioActualId, Administrador, dto);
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
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, ex.Message);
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
