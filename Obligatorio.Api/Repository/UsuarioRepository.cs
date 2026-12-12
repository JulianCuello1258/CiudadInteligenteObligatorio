using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Repository
{
    public class UsuarioRepository : IUsuarioRepository
    {
        private readonly AppDbContext _context;

        public UsuarioRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<Usuario?> GetByEmailAsync(string email)
        {
            return await _context.Usuarios
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.Email == email);
        }

        public async Task AddAsync(Usuario usuario)
        {
            await _context.Usuarios.AddAsync(usuario);
            await _context.SaveChangesAsync();
        }

        public async Task<List<Usuario>> GetAllAsync(string? rol)
        {
            IQueryable<Usuario> query = _context.Usuarios.AsNoTracking();

            if(!string.IsNullOrEmpty(rol))
            {
                query = query.Where(u => u.Rol == rol);
            }
            return await query.OrderBy(u => u.Nombre).ToListAsync();
        }

        public async Task<Usuario?> GetByIdAsync(int id)
        {
            return await _context.Usuarios.FindAsync(id);
        }

        public async Task<bool> EmailExisteAsync(string email)
        {
            return await _context.Usuarios.AnyAsync(u => u.Email == email);
        }

        public async Task UpdateAsync(Usuario usuario)
        {
            await _context.SaveChangesAsync();
        }

        // ¿Es líder de algún reporte que todavía está en curso (Reportado o En proceso)?
        public async Task<bool> LiderReporteAsync(int usuarioId)
        {
            return await _context.AsignacionesEmpleado.AnyAsync(a =>
                a.EmpleadoId == usuarioId &&
                a.EsLider &&
                a.Activa &&
                _context.Reportes.Any(r => r.Id == a.ReporteId &&
                    (r.Estado == "Reportado" || r.Estado == "En proceso")));
        }

        public async Task<bool> AsignadoReporteEnCursoAsync(int usuarioId)
        {
            return await _context.AsignacionesEmpleado.AnyAsync(a =>
                a.EmpleadoId == usuarioId &&
                a.Activa &&
                _context.Reportes.Any(r => r.Id == a.ReporteId &&
                    (r.Estado == "Reportado" || r.Estado == "En proceso")));
        }

        public async Task<List<CodigoVerificacion>> GetCodigosSinUsarAsync(int usuarioId)
        {
            return await _context.CodigosVerificacion
                .Where(c => c.UsuarioId == usuarioId && !c.Usado)
                .ToListAsync();
        }

        public async Task AddCodigoAsync(CodigoVerificacion codigo)
        {
            await _context.CodigosVerificacion.AddAsync(codigo);

            await _context.SaveChangesAsync();
        }

        public async Task<CodigoVerificacion?> GetCodigoActivoAsync(int usuarioId, string codigo)
        {
            var ahora = DateTime.UtcNow;

            return await _context.CodigosVerificacion
                .Where(c => c.UsuarioId == usuarioId && !c.Usado && c.FechaExpiracion > ahora && c.Codigo == codigo)
                .OrderByDescending(c => c.Id)
                .FirstOrDefaultAsync();
        }

        public async Task UpdateCodigoAsync(CodigoVerificacion codigo)
        {
            await _context.SaveChangesAsync();
        }
    }
}
