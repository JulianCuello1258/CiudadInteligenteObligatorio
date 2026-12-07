using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface IUsuarioRepository
    {
        Task<Usuario?> GetByEmailAsync(string email);
        Task AddAsync(Usuario usuario);

        Task<List<Usuario>> GetAllAsync(string? rol);
        Task<Usuario?> GetByIdAsync(int id);
        Task<bool> EmailExisteAsync(string email);
        Task UpdateAsync(Usuario usuario);
        Task<bool> LiderReporteAsync(int usuarioId);
    }
}