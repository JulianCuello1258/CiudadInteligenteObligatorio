using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IEstadisticaRepository
    {
        Task<EstadisticasDto> ObtenerAsync(DateOnly? fechaDesde, DateOnly? fechaHasta);
    }
}
