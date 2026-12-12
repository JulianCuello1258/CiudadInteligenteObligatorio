namespace Obligatorio.Api.DTOs
{
    public record LoginRequestDto(
       string Email,
       string Password
   );

    public record LoginResponseDto(
        string AccessToken,
        DateTime ExpiresAtUtc,
        string Nombre,
        string Rol,
        bool RequiereCodigo
    );
}
