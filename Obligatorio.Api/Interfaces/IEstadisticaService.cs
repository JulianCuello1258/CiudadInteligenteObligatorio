using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IEstadisticaService
    {
        Task<EstadisticasDto> ObtenerAsync(DateOnly? fechaDesde, DateOnly? fechaHasta);
    }
}
