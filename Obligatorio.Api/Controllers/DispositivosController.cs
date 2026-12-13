using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Service;

namespace Obligatorio.Api.Controllers
{
    // Registro del token de notificaciones push del celular (clase 11: POST /api/devices/push-token)
    [ApiController]
    [Authorize]
    [Route("api/dispositivos")]
    public class DispositivosController : ControllerBase
    {
        private readonly PushService _push;

        public DispositivosController(PushService push)
        {
            _push = push;
        }

        private int UsuarioActualId
        {
            get
            {
                var valor = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
                return int.TryParse(valor, out var id) ? id : 0;
            }
        }

        // El usuario sale del token, nunca del body
        [HttpPost("push-token")]
        public async Task<IActionResult> Registrar([FromBody] PushTokenDto dto)
        {
            await _push.RegistrarAsync(UsuarioActualId, dto.Token, dto.Plataforma);
            return NoContent();
        }

        // Al cerrar sesión: el celular deja de recibir avisos de este usuario
        [HttpDelete("push-token")]
        public async Task<IActionResult> Quitar([FromBody] PushTokenDto dto)
        {
            await _push.DesactivarAsync(UsuarioActualId, dto.Token);
            return NoContent();
        }
    }
}
