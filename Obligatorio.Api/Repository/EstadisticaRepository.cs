using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Repository
{
    public class EstadisticaRepository : IEstadisticaRepository
    {
        private readonly AppDbContext _context;

        public EstadisticaRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<EstadisticasDto> ObtenerAsync(DateOnly? fechaDesde, DateOnly? fechaHasta)
        {
            IQueryable<Reporte> query = _context.Reportes.AsNoTracking();

            if (fechaDesde.HasValue)
            {
                var desde = fechaDesde.Value.ToDateTime(TimeOnly.MinValue);
                query = query.Where(r => r.FechaRegistro >= desde);
            }

            if (fechaHasta.HasValue)
            {
                var hasta = fechaHasta.Value.AddDays(1).ToDateTime(TimeOnly.MinValue);
                query = query.Where(r => r.FechaRegistro < hasta);
            }

            var reportes = await query
                .Select(r => new
                {
                    Categoria = r.Categoria != null ? r.Categoria.Nombre : "Sin categoría",
                    r.Estado,
                    r.Prioridad,
                    r.FechaRegistro,
                    r.FechaSolucion
                })
                .ToListAsync();

            var obrasActivas = await _context.Obras
                .AsNoTracking()
                .CountAsync(o => o.Estado == "Planificada" || o.Estado == "En ejecución");

            var recursosEnUso = await _context.Recursos
                .AsNoTracking()
                .CountAsync(r => r.Estado == "En uso");

            var empleadosDisponibles = await _context.Usuarios
                .AsNoTracking()
                .CountAsync(u => u.Rol == "Empleado" && u.Activo &&
                    !_context.AsignacionesEmpleado.Any(a =>
                        a.EmpleadoId == u.Id &&
                        a.Activa &&
                        _context.Reportes.Any(rep =>
                            rep.Id == a.ReporteId &&
                            (rep.Estado == "Reportado" || rep.Estado == "En proceso"))));

            var resueltos = reportes
                .Where(r => r.FechaSolucion.HasValue)
                .ToList();

            var promedioDias = resueltos.Count > 0
                ? Math.Round(resueltos.Average(r => Math.Max(0, (r.FechaSolucion!.Value - r.FechaRegistro).TotalDays)), 2)
                : 0;

            return new EstadisticasDto
            {
                TotalReportes = reportes.Count,
                Pendientes = reportes.Count(r => r.Estado == "Reportado"),
                EnCurso = reportes.Count(r => r.Estado == "En proceso"),
                Solucionados = reportes.Count(r => r.Estado == "Solucionado"),
                Rechazados = reportes.Count(r => r.Estado == "Rechazado"),
                ObrasActivas = obrasActivas,
                RecursosEnUso = recursosEnUso,
                EmpleadosDisponibles = empleadosDisponibles,
                PromedioDiasResolucion = promedioDias,
                PorCategoria = reportes
                    .GroupBy(r => r.Categoria)
                    .Select(g => new DatoEstadisticoDto { Nombre = g.Key, Cantidad = g.Count() })
                    .OrderByDescending(d => d.Cantidad)
                    .ToList(),
                PorEstado = reportes
                    .GroupBy(r => r.Estado)
                    .Select(g => new DatoEstadisticoDto { Nombre = g.Key, Cantidad = g.Count() })
                    .OrderByDescending(d => d.Cantidad)
                    .ToList(),
                PorPrioridad = reportes
                    .GroupBy(r => string.IsNullOrWhiteSpace(r.Prioridad) ? "Sin asignar" : r.Prioridad)
                    .Select(g => new DatoEstadisticoDto { Nombre = g.Key, Cantidad = g.Count() })
                    .OrderByDescending(d => d.Cantidad)
                    .ToList(),
                PromedioPorCategoria = resueltos
                    .GroupBy(r => r.Categoria)
                    .Select(g => new DatoPromedioDto
                    {
                        Nombre = g.Key,
                        Dias = Math.Round(g.Average(r => Math.Max(0, (r.FechaSolucion!.Value - r.FechaRegistro).TotalDays)), 2)
                    })
                    .OrderByDescending(d => d.Dias)
                    .ToList()
            };
        }
    }
}
