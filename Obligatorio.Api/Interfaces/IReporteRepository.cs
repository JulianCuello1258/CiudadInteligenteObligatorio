using Obligatorio.Api.DTOs;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface IReporteRepository
    {
        Task<PaginaResultado> BuscarAsync(
            int? categoriaId,
            int? barrioId,
            int? autorId,
            int pagina,
            int tamanio,
            string? estado,
            string? prioridad,
            DateTime? fechaDesde,
            DateTime? fechaHasta
        );

        Task<Reporte?> GetByIdAsync(int id);

        Task AddAsync(Reporte reporte);
    }
}