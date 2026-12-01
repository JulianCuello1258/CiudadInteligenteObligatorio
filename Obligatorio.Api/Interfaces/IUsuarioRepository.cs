using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface IUsuarioRepository
    {
        Task<Usuario?> GetByEmailAsync(string email);
        Task AddAsync(Usuario usuario);
    }
}