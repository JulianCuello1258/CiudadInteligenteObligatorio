using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface ICatalogoService
    {
        Task<List<CategoriaReadDto>> GetCategoriasAsync();
        Task<List<CatalogoReadDto>> GetBarriosAsync();
    }
}
