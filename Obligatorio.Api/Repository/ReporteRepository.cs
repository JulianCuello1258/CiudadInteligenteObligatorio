using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Repository
{
    public class ReporteRepository : IReporteRepository
    {
        private readonly AppDbContext _context;

        public ReporteRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PaginaResultado> BuscarAsync(
            int? categoriaId,
            int? autorId,
            int? empleadoId,
            int pagina,
            int tamanio,
            string? estado,
            string? prioridad,
            DateTime? fechaDesde,
            DateTime? fechaHasta,
            string ordenarPor,
            bool descendente,
            int usuarioActualId,
            bool esAdministrador)
        {
            IQueryable<Reporte> query = _context.Reportes.AsNoTracking();

            // Un reporte rechazado solo lo ven los administradores y su autor en "Mis reportes"
            bool esMisReportes = autorId.HasValue && autorId.Value == usuarioActualId;

            if (!esAdministrador && !esMisReportes)
            {
                query = query.Where(r => r.Estado != "Rechazado");
            }

            if (categoriaId.HasValue)
            {
                query = query.Where(r => r.CategoriaId == categoriaId.Value);
            }

            if (autorId.HasValue)
            {
                query = query.Where(r => r.AutorId == autorId.Value);
            }

            // El empleado ve sus asignaciones actuales; el administrador también las anteriores (historial)
            if (empleadoId.HasValue)
            {
                query = query.Where(r => r.Empleados.Any(e => e.EmpleadoId == empleadoId.Value && (e.Activa || esAdministrador)));
            }

            if (!string.IsNullOrWhiteSpace(estado))
            {
                query = query.Where(r => r.Estado == estado);
            }

            if (!string.IsNullOrWhiteSpace(prioridad))
            {
                query = query.Where(r => r.Prioridad == prioridad);
            }

            if (fechaDesde.HasValue)
            {
                var desde = fechaDesde.Value.Date;
                query = query.Where(r => r.FechaRegistro >= desde);
            }

            if (fechaHasta.HasValue)
            {
                var hasta = fechaHasta.Value.Date.AddDays(1);
                query = query.Where(r => r.FechaRegistro < hasta);
            }

            int total = await query.CountAsync();

            // Ordenar por fecha, estado o categoría (se puede combinar con los filtros)
            IOrderedQueryable<Reporte> ordenada = ordenarPor switch
            {
                "estado" => descendente
                    ? query.OrderByDescending(r => r.Estado)
                    : query.OrderBy(r => r.Estado),
                "categoria" => descendente
                    ? query.OrderByDescending(r => r.Categoria!.Nombre)
                    : query.OrderBy(r => r.Categoria!.Nombre),
                _ => descendente
                    ? query.OrderByDescending(r => r.FechaRegistro)
                    : query.OrderBy(r => r.FechaRegistro)
            };

            query = ordenada.ThenBy(r => r.Id);

            int salto = (pagina - 1) * tamanio;

            var reportes = await query
                .Skip(salto)
                .Take(tamanio)
                .Select(r => new ReporteReadDto
                {
                    Id = r.Id,
                    CategoriaId = r.CategoriaId,
                    Categoria = r.Categoria!.Nombre,
                    TipoProblemaId = r.TipoProblemaId,
                    TipoProblema = r.TipoProblema!.Nombre,
                    Descripcion = r.Descripcion,
                    Direccion = r.Direccion,
                    Latitud = r.Latitud,
                    Longitud = r.Longitud,
                    Razon = r.Razon,
                    Prioridad = r.Prioridad,
                    Estado = r.Estado,
                    Reabierto = r.Reabierto,
                    MotivoRechazo = r.MotivoRechazo,
                    Autor = r.Autor!.Nombre,
                    AutorId = r.AutorId,
                    FechaRegistro = r.FechaRegistro,
                    FechaSolucion = r.FechaSolucion,
                    ResultadoEsperado = r.Resultado,
                    ReportePrincipalId = r.ReportePrincipalId,
                    ObraId = r.ObraId,
                    Obra = r.Obra != null ? r.Obra.Nombre : null,
                    Empleados = r.Empleados
                        .Where(e => e.Activa)
                        .Select(e => new EmpleadoAsignadoDto
                        {
                            EmpleadoId = e.EmpleadoId,
                            Nombre = e.Empleado!.Nombre,
                            EsLider = e.EsLider
                        }).ToList(),
                    Recursos = r.Recursos
                        .Where(rec => rec.Activa)
                        .Select(rec => new RecursoAsignadoDto
                        {
                            RecursoId = rec.RecursoId,
                            Nombre = rec.Recurso!.Nombre,
                            Tipo = rec.Recurso!.Tipo
                        }).ToList(),
                    Fotos = r.Fotos.Select(f => new FotoReadDto
                    {
                        Id = f.Id,
                        Url = f.Url,
                        Verificada = f.Verificada,
                        UsuarioId = f.UsuarioId,
                        Autor = f.Usuario!.Nombre,
                        FechaRegistro = f.FechaRegistro,
                        Latitud = f.Latitud,
                        Longitud = f.Longitud
                    }).ToList()
                })
                .ToListAsync();

            return new PaginaResultado
            {
                Items = reportes,
                Total = total,
                Pagina = pagina,
                Tamanio = tamanio,
                TotalPaginas = (int)Math.Ceiling((double)total / tamanio)
            };
        }

        public async Task<Reporte?> GetByIdAsync(int id)
        {
            return await _context.Reportes
                .AsSplitQuery()
                .Include(r => r.Categoria)
                .Include(r => r.TipoProblema)
                .Include(r => r.Autor)
                .Include(r => r.Obra)
                .Include(r => r.Fotos)
                    .ThenInclude(f => f.Usuario)
                .Include(r => r.Historial)
                    .ThenInclude(h => h.Usuario)
                .Include(r => r.Empleados)
                    .ThenInclude(e => e.Empleado)
                .Include(r => r.Recursos)
                    .ThenInclude(rec => rec.Recurso)
                .Include(r => r.Avance)
                    .ThenInclude(a => a.Usuario)
                .Include(r => r.Avance)
                    .ThenInclude(a => a.Fotos)
                        .ThenInclude(f => f.Usuario)
                .FirstOrDefaultAsync(r => r.Id == id);
        }

        public async Task AddAsync(Reporte reporte)
        {
            await _context.Reportes.AddAsync(reporte);
            await _context.SaveChangesAsync();
        }

        public async Task<int> ContarFotosAsync(int reporteId)
        {
            return await _context.Fotos.CountAsync(f => f.ReporteId == reporteId);
        }

        public async Task AddFotosAsync(List<Foto> fotos)
        {
            await _context.Fotos.AddRangeAsync(fotos);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Reporte reporte)
        {
            await _context.SaveChangesAsync();
        }

        public async Task<List<int>> GetDuplicadosAsync(int reporteId)
        {
            return await _context.Reportes
                .Where(r => r.ReportePrincipalId == reporteId)
                .Select(r => r.Id)
                .ToListAsync();
        }

        public async Task<List<Reporte>> GetReportesDuplicadosAsync(int reporteId)
        {
            return await _context.Reportes
                .Include(r => r.Historial)
                .Include(r => r.Recursos)
                    .ThenInclude(rec => rec.Recurso)
                .Where(r => r.ReportePrincipalId == reporteId)
                .ToListAsync();
        }

        public async Task<bool> TieneEmpleadosAsync(int reporteId)
        {
            return await _context.AsignacionesEmpleado.AnyAsync(r => r.ReporteId == reporteId && r.Activa);
        }

        public async Task<bool> EmpleadoAsignadoAsync(int reporteId, int empleadoId)
        {
            return await _context.AsignacionesEmpleado.AnyAsync(r => r.ReporteId == reporteId && r.EmpleadoId == empleadoId && r.Activa);
        }

        public async Task<bool> EsLiderAsync(int reporteId, int empleadoId)
        {
            return await _context.AsignacionesEmpleado.AnyAsync(r => r.ReporteId == reporteId && r.EmpleadoId == empleadoId && r.Activa && r.EsLider);
        }
    }
}
