using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IReporteService
    {
        Task<PaginaResultado> BuscarAsync(int? categoriaId, int? barrioId, int? autorId, int pagina, int tamanio, string? estado, string? prioridad, DateTime? fechaDesde, DateTime? fechaHasta);
        Task<ReporteReadDto> GetByIdAsync(int id);
        Task<ReporteReadDto> CreateAsync(ReporteCreateDto dto);
    }
}