using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IObraService
    {
        Task<List<ObraReadDto>> GetAllAsync();
        Task<ObraReadDto> GetByIdAsync(int id);
        Task<ObraReadDto> CreateAsync(ObraCreateDto dto, int usuarioActualId);
        Task UpdateAsync(int id, ObraUpdateDto dto, int usuarioActualId);
        Task VincularReporteAsync(int obraId, int reporteId, int usuarioActualId);
    }
}
