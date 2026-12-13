using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Service;

namespace Obligatorio.Api.Filters
{
    // Aviso push a los administradores cuando entra un reporte nuevo.
    // Si el pedido fue un reintento con la misma clave de idempotencia, no se vuelve a avisar.
    [AttributeUsage(AttributeTargets.Method)]
    public class AvisarReporteNuevoAttribute : Attribute, IAsyncActionFilter
    {
        public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
        {
            var ejecutada = await next();
            if (ejecutada.Exception != null || ejecutada.Result is not ObjectResult { Value: ReporteReadDto reporte }) return;

            var push = context.HttpContext.RequestServices.GetRequiredService<PushService>();
            await push.EnviarAsync(
                await push.AdministradoresAsync(),
                "Nuevo reporte",
                $"#{reporte.Id} {reporte.TipoProblema}",
                $"/reporte/{reporte.Id}");
        }
    }
}
