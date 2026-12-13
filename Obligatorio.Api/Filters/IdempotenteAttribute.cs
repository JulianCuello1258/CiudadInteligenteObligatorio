using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Filters
{
    // Clave de idempotencia (manual de persistencia offline de la clase 07):
    // la app manda "X-Idempotency-Key: <uuid>" en cada operación. Si esa clave ya se procesó
    // para el mismo usuario, se devuelve la respuesta guardada y no se vuelve a crear nada.
    // Sin el encabezado (por ejemplo, desde la web) el endpoint funciona igual que antes.
    [AttributeUsage(AttributeTargets.Method)]
    public class IdempotenteAttribute : Attribute, IAsyncActionFilter
    {
        public const string Encabezado = "X-Idempotency-Key";
        private static readonly TimeSpan Vigencia = TimeSpan.FromDays(7);
        private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

        public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
        {
            var clave = context.HttpContext.Request.Headers[Encabezado].ToString().Trim();
            var valor = context.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier)
                        ?? context.HttpContext.User.FindFirstValue("sub");

            if (string.IsNullOrEmpty(clave) || !int.TryParse(valor, out var usuarioId))
            {
                await next();
                return;
            }

            if (clave.Length > 100)
            {
                context.Result = new BadRequestObjectResult($"{Encabezado} no puede superar los 100 caracteres.");
                return;
            }

            var db = context.HttpContext.RequestServices.GetRequiredService<AppDbContext>();

            var previa = await db.OperacionesIdempotentes.AsNoTracking()
                .FirstOrDefaultAsync(o => o.UsuarioId == usuarioId && o.Clave == clave);

            if (previa != null)
            {
                context.HttpContext.Response.Headers["Idempotent-Replayed"] = "true";
                context.Result = new ContentResult
                {
                    StatusCode = previa.CodigoEstado,
                    Content = previa.Respuesta,
                    ContentType = "application/json; charset=utf-8"
                };
                return;
            }

            var ejecutada = await next();

            // Solo se guardan las respuestas correctas: si falló, el reintento debe volver a intentarlo
            if (ejecutada.Exception != null || ejecutada.Result is not ObjectResult resultado)
            {
                return;
            }

            var codigo = resultado.StatusCode ?? StatusCodes.Status200OK;
            if (codigo < 200 || codigo >= 300)
            {
                return;
            }

            db.OperacionesIdempotentes.Add(new OperacionIdempotente
            {
                UsuarioId = usuarioId,
                Clave = clave,
                CodigoEstado = codigo,
                Respuesta = JsonSerializer.Serialize(resultado.Value, Json),
                Fecha = DateTime.UtcNow
            });

            try
            {
                await db.SaveChangesAsync();

                var limite = DateTime.UtcNow - Vigencia;
                await db.OperacionesIdempotentes.Where(o => o.Fecha < limite).ExecuteDeleteAsync();
            }
            catch (DbUpdateException)
            {
                // Otro pedido con la misma clave se guardó primero: no hace falta hacer nada
            }
        }
    }
}
