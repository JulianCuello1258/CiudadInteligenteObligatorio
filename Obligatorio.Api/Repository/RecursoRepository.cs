using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Repository
{
    public class RecursoRepository : IRecursoRepository
    {
        private readonly AppDbContext _context;

        public RecursoRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<RecursoReadDto>> GetAllAsync(string? estado)
        {
            IQueryable<Recurso> query = _context.Recursos.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(estado))
            {
                query = query.Where(r => r.Estado == estado);
            }

            return await query
                .OrderBy(r => r.Nombre)
                .Select(r => new RecursoReadDto
                {
                    Id = r.Id,
                    Nombre = r.Nombre,
                    Tipo = r.Tipo,
                    Estado = r.Estado,
                    Descripcion = r.Descripcion,
                    ReporteId = _context.AsignacionesRecurso
                        .Where(a => a.RecursoId == r.Id && a.Activa)
                        .Select(a => (int?)a.ReporteId)
                        .FirstOrDefault()
                }).ToListAsync();
        }

        public async Task<Recurso?> GetByIdAsync(int id)
        {
            return await _context.Recursos.FindAsync(id);
        }

        // La asignación actual del recurso (si está en uso)
        public async Task<AsignacionRecurso?> GetAsignacionActivaAsync(int recursoId)
        {
            return await _context.AsignacionesRecurso.FirstOrDefaultAsync(a => a.RecursoId == recursoId && a.Activa);
        }

        public async Task AddAsync(Recurso recurso)
        {
            await _context.Recursos.AddAsync(recurso);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Recurso recurso)
        {
            await _context.SaveChangesAsync();
        }
    }
}