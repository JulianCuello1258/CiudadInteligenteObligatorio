using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IAvanceService
    {
        Task ValidarAvanceAsync(int reporteId, int usuarioActualId, AvanceCreateDto dto, int cantidad);
        Task<AvanceReadDto> AgregarAsync(int reporteId, int usuarioActualId, AvanceCreateDto dto, List<(string Url, string Key)> fotos);
    }
}
