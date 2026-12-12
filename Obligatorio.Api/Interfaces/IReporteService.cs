using Obligatorio.Api.DTOs;

namespace Obligatorio.Api.Interfaces
{
    public interface IReporteService
    {
        Task<PaginaResultado> BuscarAsync(int? categoriaId, int? autorId, int? empleadoId, int pagina, int tamanio, string? estado, string? prioridad, DateTime? fechaDesde, DateTime? fechaHasta, string? ordenarPor, bool descendente, int usuarioActualId, bool esAdministrador);
        Task<ReporteReadDto> GetByIdAsync(int id, int usuarioActualId, bool esAdministrador);
        Task<ReporteReadDto> CreateAsync(ReporteCreateDto dto, int autorId);
        Task ValidarAltaFotosAsync(int reporteId, int usuarioActualId, bool esAdministrador, int cantidad);
        Task AgregarFotosAsync(int reporteId, int usuarioActualId, List<(string Url, string Key)> fotos);

        Task VerificarFotoAsync(int reporteId, int fotoId);
        Task VerificarAsync(int reporteId, int usuarioActualId, VerificacionDto dto);
        Task ResponderAsync(int reporteId, int usuarioActualId, RespuestaCreateDto dto);
        Task CambiarEstadoAsync(int reporteId, int usuarioActualId, bool esAdministrador, CambioEstadoDto dto);
        Task DuplicadoAsync(int reporteId, int usuarioActualId, DuplicadoDto dto);
        Task ValidarSolucionAsync(int reporteId, int usuarioActualId, bool esAdministrador, bool? resultadoEsperado, string? comentario, int cantidad);
        Task MarcarSolucionadoAsync(int reporteId, int usuarioActualId, bool resultadoEsperado, string? comentario, List<(string Url, string Key)> fotos);
        Task ConfirmarSolucionAsync(int reporteId, int usuarioActualId, bool esAdministrador, ConfirmacionSolucionDto dto);
    }
}
