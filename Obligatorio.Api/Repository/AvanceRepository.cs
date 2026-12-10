using Obligatorio.Api.Data;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Repository
{
    public class AvanceRepository : IAvanceRepository
    {
        private readonly AppDbContext _context;

        public AvanceRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task AddAsync(Avance avance)
        {
            await _context.Avances.AddAsync(avance);
            await _context.SaveChangesAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
