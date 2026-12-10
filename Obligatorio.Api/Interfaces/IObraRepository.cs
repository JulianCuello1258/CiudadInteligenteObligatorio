using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface IObraRepository
    {
        Task<List<Obra>> GetAllAsync();
        Task<Obra?> GetByIdAsync(int id);
        Task<Obra?> GetByIdConReportesAsync(int id);
        Task AddAsync(Obra obra);
        Task AddAuditoriaAsync(RegistroAuditoria registro);
        Task SaveChangesAsync();
    }
}
