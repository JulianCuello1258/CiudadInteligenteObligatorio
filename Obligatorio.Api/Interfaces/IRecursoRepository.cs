using Obligatorio.Api.DTOs;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface IRecursoRepository
    {
        Task<List<RecursoReadDto>> GetAllAsync(string? estado);
        Task<Recurso?> GetByIdAsync(int id);
        Task<AsignacionRecurso?> GetAsignacionActivaAsync(int recursoId);
        Task AddAsync(Recurso recurso);
        Task UpdateAsync(Recurso recurso);
    }
}