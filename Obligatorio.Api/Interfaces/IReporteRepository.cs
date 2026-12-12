using Obligatorio.Api.DTOs;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface IReporteRepository
    {
        Task<PaginaResultado> BuscarAsync(
            int? categoriaId,
            int? autorId,
            int? empleadoId,
            int pagina,
            int tamanio,
            string? estado,
            string? prioridad,
            DateTime? fechaDesde,
            DateTime? fechaHasta,
            string ordenarPor,
            bool descendente,
            int usuarioActualId,
            bool esAdministrador
        );

        Task<Reporte?> GetByIdAsync(int id);

        Task AddAsync(Reporte reporte);

        Task<int> ContarFotosAsync(int reporteId);

        Task AddFotosAsync(List<Foto> fotos);

        Task UpdateAsync(Reporte reporte);

        Task<List<int>> GetDuplicadosAsync(int reporteId);

        Task<List<Reporte>> GetReportesDuplicadosAsync(int reporteId);

        Task<bool> TieneEmpleadosAsync(int reporteId);

        Task<bool> EmpleadoAsignadoAsync(int reporteId, int empleadoId);

        Task<bool> EsLiderAsync(int reporteId, int empleadoId);
    }
}
