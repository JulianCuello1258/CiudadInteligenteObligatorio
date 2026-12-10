using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface IAsignacionRepository
    {
        Task<List<Usuario>> GetUsuariosPorIdsAsync(List<int> ids);
        Task<List<Recurso>> GetRecursosPorIdsAsync(List<int> ids);
        Task SaveChangesAsync();
    }
}
