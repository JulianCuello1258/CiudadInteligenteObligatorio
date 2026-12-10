using Obligatorio.Api.DTOs;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface IAuditoriaRepository
    {
        Task<PaginaAuditoria> BuscarAsync(int pagina, int tamanio, string? cosa, int? cosaId);
        Task AddAsync(RegistroAuditoria registro);
    }
}
