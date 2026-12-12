using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IUsuarioService
    {
        Task<List<UsuarioReadDto>> GetAllAsync(string? rol);

        Task<UsuarioReadDto> GetByIdAsync(int id);

        Task<UsuarioReadDto> CreateAsync(UsuarioCreateDto dto, int usuarioActualId);

        Task UpdateAsync(int id, UsuarioUpdateDto dto, int usuarioActualId);
    }
}