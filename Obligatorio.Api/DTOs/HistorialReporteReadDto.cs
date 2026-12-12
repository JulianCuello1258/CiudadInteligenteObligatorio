namespace Obligatorio.Api.DTOs
{
    public class HistorialReporteReadDto
    {
        public string Tipo { get; set; } = string.Empty;
        public string EstadoAnterior { get; set; } = string.Empty;
        public string EstadoNuevo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public int UsuarioId { get; set; }
        public string Usuario { get; set; } = string.Empty;
        public DateTime FechaRegistro { get; set; }
    }
}