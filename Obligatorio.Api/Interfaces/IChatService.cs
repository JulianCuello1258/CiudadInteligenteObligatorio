using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IChatService
    {
        Task<SugerenciaReporteDto> AnalizarImagenAsync(IFormFile imagen);
    }
}
