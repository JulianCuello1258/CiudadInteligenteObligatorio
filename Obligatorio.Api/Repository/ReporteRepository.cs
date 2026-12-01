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
            int? barrioId,
            int? autorId,
            int pagina,
            int tamanio,
            string? estado,
            string? prioridad,
            DateTime? fechaDesde,
            DateTime? fechaHasta)
        {
            IQueryable<Reporte> query = _context.Reportes.AsNoTracking();

            if (categoriaId.HasValue)
            {
                query = query.Where(r => r.CategoriaId == categoriaId.Value);
            }

            if (barrioId.HasValue)
            {
                query = query.Where(r => r.BarrioId == barrioId.Value);
            }

            if (autorId.HasValue)
            {
                query = query.Where(r => r.AutorId == autorId.Value);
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

            query = query.OrderByDescending(r => r.FechaRegistro).ThenBy(r => r.Id);

            int salto = (pagina - 1) * tamanio;

            var reportes = await query
                .Skip(salto)
                .Take(tamanio)
                .Select(r => new ReporteReadDto
                {
                    Id = r.Id,
                    CategoriaId = r.CategoriaId,
                    Categoria = r.Categoria!.Nombre,
                    TipoProblema = r.TipoProblema!.Nombre,
                    Descripcion = r.Descripcion,
                    Direccion = r.Direccion,
                    Barrio = r.Barrio!.Nombre,
                    Latitud = r.Latitud,
                    Longitud = r.Longitud,
                    Razon = r.Razon,
                    Prioridad = r.Prioridad,
                    Estado = r.Estado,
                    Reabierto = r.Reabierto,
                    MotivoRechazo = r.MotivoRechazo,
                    Autor = r.Autor!.Nombre,
                    FechaRegistro = r.FechaRegistro,
                    FechaSolucion = r.FechaSolucion,
                    Fotos = r.Fotos.Select(f => f.Url).ToList()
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
                .Include(r => r.Categoria)
                .Include(r => r.TipoProblema)
                .Include(r => r.Barrio)
                .Include(r => r.Autor)
                .Include(r => r.Fotos)
                .Include(r => r.Historial)
                    .ThenInclude(h => h.Usuario)
                .FirstOrDefaultAsync(r => r.Id == id);
        }

        public async Task AddAsync(Reporte reporte)
        {
            await _context.Reportes.AddAsync(reporte);
            await _context.SaveChangesAsync();
        }
    }
}
