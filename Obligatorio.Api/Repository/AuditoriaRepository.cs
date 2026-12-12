using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Repository
{
    public class AuditoriaRepository : IAuditoriaRepository
    {
        private readonly AppDbContext _context;

        public AuditoriaRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PaginaAuditoria> BuscarAsync(int pagina, int tamanio, string? cosa, int? cosaId)
        {
            IQueryable<RegistroAuditoria> query = _context.Auditoria.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(cosa))
            {
                query = query.Where(r => r.Cosa == cosa);
            }

            if (cosaId.HasValue)
            {
                query = query.Where(r => r.CosaId == cosaId.Value);
            }

            var total = await query.CountAsync();
            var salto = (pagina - 1) * tamanio;

            var items = await query
                .OrderByDescending(r => r.FechaRegistro)
                .ThenByDescending(r => r.Id)
                .Skip(salto)
                .Take(tamanio)
                .Select(r => new RegistroAuditoriaReadDto
                {
                    Id = r.Id,
                    Usuario = r.Usuario != null ? r.Usuario.Nombre : string.Empty,
                    Cosa = r.Cosa,
                    CosaId = r.CosaId,
                    Accion = r.Accion,
                    ValorAnterior = r.ValorAnterior,
                    ValorNuevo = r.ValorNuevo,
                    FechaRegistro = r.FechaRegistro
                })
                .ToListAsync();

            return new PaginaAuditoria
            {
                Items = items,
                Total = total,
                Pagina = pagina,
                Tamanio = tamanio,
                TotalPaginas = (int)Math.Ceiling((double)total / tamanio)
            };
        }

        public async Task AddAsync(RegistroAuditoria registro)
        {
            await _context.Auditoria.AddAsync(registro);
            await _context.SaveChangesAsync();
        }
    }
}
