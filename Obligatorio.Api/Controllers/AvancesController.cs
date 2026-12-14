using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Obligatorio.Api.Filters;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Service;
using System.Security.Claims;

namespace Obligatorio.Api.Controllers
{
    [ApiController]
    [Authorize(Roles = "Empleado,Administrador")]
    [Route("api/reportes/{reporteId}/avances")]
    public class AvancesController : ControllerBase
    {
        private readonly IAvanceService _service;
        private readonly UploadthingService _uploadService;

        public AvancesController(IAvanceService service, UploadthingService uploadService)
        {
            _service = service;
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

        [HttpPost]
        [Idempotente]
        [Consumes("multipart/form-data")]
        [DisableRequestSizeLimit]
        public async Task<ActionResult<AvanceReadDto>> Post(
            int reporteId,
            [FromForm] AvanceCreateDto dto,
            [FromForm] List<IFormFile>? fotos)
        {
            try
            {
                await _service.ValidarAvanceAsync(reporteId, UsuarioActualId, dto, fotos?.Count ?? 0);

                var archivos = fotos ?? new List<IFormFile>();

                foreach (var file in archivos)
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

                foreach (var file in archivos)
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

                var avance = await _service.AgregarAsync(reporteId, UsuarioActualId, dto, subidas);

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
