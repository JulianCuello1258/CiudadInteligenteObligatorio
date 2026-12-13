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

        // Al cerrar sesión: el celular deja de recibir avisos de este usuario.
        // También sin sesión (AllowAnonymous): si el JWT ya venció, el celular igual puede darse de baja
        // con su token de Expo, que solo conoce ese celular. Sin sesión se desactiva por token.
        [AllowAnonymous]
        [HttpDelete("push-token")]
        public async Task<IActionResult> Quitar([FromBody] PushTokenDto dto)
        {
            int? usuarioId = User.Identity?.IsAuthenticated == true ? UsuarioActualId : null;
            await _push.DesactivarAsync(usuarioId, dto.Token);
            return NoContent();
        }
    }
}
