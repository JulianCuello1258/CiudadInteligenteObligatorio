using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Repository
{
    public class CatalogoRepository : ICatalogoRepository
    {
        private readonly AppDbContext _context;

        public CatalogoRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Categoria>> GetCategoriasAsync()
        {
            return await _context.Categorias
                .Include(c => c.Tipos)
                .OrderBy(c => c.Nombre)
                .ToListAsync();
        }

        public async Task<List<Barrio>> GetBarriosAsync()
        {
            return await _context.Barrios
                .OrderBy(b => b.Nombre)
                .ToListAsync();
        }

        public async Task<TipoProblema?> GetTipoProblemaByIdAsync(int id)
        {
            return await _context.TiposProblema.FindAsync(id);
        }

        public async Task<Barrio?> GetBarrioByIdAsync(int id)
        {
            return await _context.Barrios.FindAsync(id);
        }
    }
}
