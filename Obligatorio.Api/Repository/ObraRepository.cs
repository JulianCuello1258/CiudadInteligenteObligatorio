using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Repository
{
    public class ObraRepository : IObraRepository
    {
        private readonly AppDbContext _context;

        public ObraRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Obra>> GetAllAsync()
        {
            return await _context.Obras
                .AsNoTracking()
                .OrderByDescending(o => o.FechaInicio)
                .ThenByDescending(o => o.Id)
                .ToListAsync();
        }

        public async Task<Obra?> GetByIdAsync(int id)
        {
            return await _context.Obras.FindAsync(id);
        }

        public async Task<Obra?> GetByIdConReportesAsync(int id)
        {
            return await _context.Obras
                .AsSplitQuery()
                .Include(o => o.Reportes)
                    .ThenInclude(r => r.Categoria)
                .Include(o => o.Reportes)
                    .ThenInclude(r => r.TipoProblema)
                .Include(o => o.Reportes)
                    .ThenInclude(r => r.Autor)
                .Include(o => o.Reportes)
                    .ThenInclude(r => r.Fotos)
                        .ThenInclude(f => f.Usuario)
                .Include(o => o.Reportes)
                    .ThenInclude(r => r.Recursos)
                        .ThenInclude(rec => rec.Recurso)
                .FirstOrDefaultAsync(o => o.Id == id);
        }

        public async Task AddAsync(Obra obra)
        {
            await _context.Obras.AddAsync(obra);
            await _context.SaveChangesAsync();
        }

        public async Task AddAuditoriaAsync(RegistroAuditoria registro)
        {
            await _context.Auditoria.AddAsync(registro);
            await _context.SaveChangesAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
