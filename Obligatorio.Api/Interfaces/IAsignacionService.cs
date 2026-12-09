using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IAsignacionService
    {
        Task AsignarAsync(int reporteId, int usuarioActualId, AsignacionCreateDto dto);
    }
}
