using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IAuditoriaService
    {
        Task<PaginaAuditoria> BuscarAsync(int pagina, int tamanio, string? cosa, int? cosaId);
    }
}
