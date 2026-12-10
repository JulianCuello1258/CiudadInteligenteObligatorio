using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IAuthService
    {
        Task<LoginResponseDto?> LoginAsync(LoginRequestDto request);
        Task<LoginResponseDto> VerificarCodigoAsync(VerificarCodigoDto request);
        Task<RegisterResponseDto?> RegistrarAsync(RegisterRequestDto request);
    }
}
