using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IAvanceService
    {
        Task<AvanceReadDto> AgregarAsync(int reporteId, int usuarioActualId, AvanceCreateDto dto, List<IFormFile>? fotos);
    }
}
