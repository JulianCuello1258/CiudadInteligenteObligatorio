using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IChatService
    {
        Task<MensajeDto> EnviarAsync(EnviarImagenDto request);
        Task<List<MensajeDto>> ObtenerHistorialAsync(Guid id);
        Task<SugerenciaReporteDto> AnalizarImagenAsync(IFormFile imagen);
    }
}
