using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface IAvanceRepository
    {
        Task AddAsync(Avance avance);
        Task SaveChangesAsync();
    }
}
