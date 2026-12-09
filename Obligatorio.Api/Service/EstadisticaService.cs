using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;

namespace Obligatorio.Api.Service
{
    public class EstadisticaService : IEstadisticaService
    {
        private readonly IEstadisticaRepository _repository;

        public EstadisticaService(IEstadisticaRepository repository)
        {
            _repository = repository;
        }

        public async Task<EstadisticasDto> ObtenerAsync(DateOnly? fechaDesde, DateOnly? fechaHasta)
        {
            if (fechaDesde.HasValue && fechaHasta.HasValue && fechaDesde.Value > fechaHasta.Value)
            {
                throw new ArgumentException("La fecha 'Desde' no puede ser mayor que 'Hasta'.");
            }

            return await _repository.ObtenerAsync(fechaDesde, fechaHasta);
        }
    }
}
