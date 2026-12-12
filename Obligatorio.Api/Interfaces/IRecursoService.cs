using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IRecursoService
    {
        Task<List<RecursoReadDto>> GetAllAsync(string? estado);
        Task<RecursoReadDto> GetByIdAsync(int id);
        Task<RecursoReadDto> CreateAsync(RecursoCreateDto dto, int usuarioActualId);
        Task UpdateAsync(int id, RecursoUpdateDto dto, int usuarioActualId);
    }
}