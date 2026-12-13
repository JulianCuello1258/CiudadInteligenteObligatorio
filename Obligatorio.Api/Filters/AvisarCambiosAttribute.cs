using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.Service;

namespace Obligatorio.Api.Filters
{
    // Avisos push cuando una acción cambia un reporte (los mismos avisos que antes calculaba la app):
    //  - al autor, si su reporte cambió de estado;
    //  - a cada empleado que quedó asignado al reporte.
    // Mira el reporte antes y después de la acción, y solo avisa si la acción salió bien.
    [AttributeUsage(AttributeTargets.Method)]
    public class AvisarCambiosAttribute : Attribute, IAsyncActionFilter
    {
        private record Foto(string Estado, int AutorId, string Tipo, HashSet<int> Empleados);

        public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
        {
            if (!context.ActionArguments.TryGetValue("id", out var valorId) || valorId is not int reporteId)
            {
                await next();
                return;
            }

            var servicios = context.HttpContext.RequestServices;
            var db = servicios.GetRequiredService<AppDbContext>();
            var antes = await LeerAsync(db, reporteId);

            var ejecutada = await next();
            var codigo = (ejecutada.Result as IStatusCodeActionResult)?.StatusCode ?? 200;
            if (antes == null || ejecutada.Exception != null || codigo < 200 || codigo >= 300) return;

            db.ChangeTracker.Clear();
            var despues = await LeerAsync(db, reporteId);
            if (despues == null) return;

            var push = servicios.GetRequiredService<PushService>();
            var actor = context.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (antes.Estado != despues.Estado && despues.AutorId.ToString() != actor)
            {
                await push.EnviarAsync(
                    new[] { despues.AutorId },
                    "Tu reporte cambió de estado",
                    $"#{reporteId} {despues.Tipo}: {antes.Estado} → {despues.Estado}",
                    $"/reporte/{reporteId}");
            }

            var nuevos = despues.Empleados.Except(antes.Empleados).ToList();
            if (nuevos.Count > 0)
            {
                await push.EnviarAsync(nuevos, "Nueva tarea asignada", $"#{reporteId} {despues.Tipo}", $"/tarea/{reporteId}");
            }
        }

        private static async Task<Foto?> LeerAsync(AppDbContext db, int reporteId)
        {
            var r = await db.Reportes.AsNoTracking()
                .Where(x => x.Id == reporteId)
                .Select(x => new { x.Estado, x.AutorId, Tipo = x.TipoProblema != null ? x.TipoProblema.Nombre : "" })
                .FirstOrDefaultAsync();
            if (r == null) return null;

            var empleados = await db.AsignacionesEmpleado.AsNoTracking()
                .Where(a => a.ReporteId == reporteId && a.Activa)
                .Select(a => a.EmpleadoId)
                .ToListAsync();

            return new Foto(r.Estado, r.AutorId, r.Tipo, empleados.ToHashSet());
        }
    }
}
