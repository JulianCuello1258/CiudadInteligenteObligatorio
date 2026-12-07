using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface ICatalogoRepository
    {
        Task<List<Categoria>> GetCategoriasAsync();
        Task<TipoProblema?> GetTipoProblemaByIdAsync(int id);
    }
}
