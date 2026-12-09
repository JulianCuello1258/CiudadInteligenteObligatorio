using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Repository
{
    public class AsignacionRepository : IAsignacionRepository
    {
        private readonly AppDbContext _context;

        public AsignacionRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Usuario>> GetUsuariosPorIdsAsync(List<int> ids)
        {
            return await _context.Usuarios
                .Where(u => ids.Contains(u.Id))
                .ToListAsync();
        }

        public async Task<List<Recurso>> GetRecursosPorIdsAsync(List<int> ids)
        {
            return await _context.Recursos
                .Where(r => ids.Contains(r.Id))
                .ToListAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
