using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface ICatalogoRepository
    {
        Task<List<Categoria>> GetCategoriasAsync();
        Task<List<Barrio>> GetBarriosAsync();
        Task<TipoProblema?> GetTipoProblemaByIdAsync(int id);
        Task<Barrio?> GetBarrioByIdAsync(int id);
    }
}
