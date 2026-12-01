namespace CiudadInteligenteObligatorio.DTOs
{
    public class HistorialReporteReadDto
    {
        public string Tipo { get; set; } = string.Empty;
        public string EstadoAnterior { get; set; } = string.Empty;
        public string EstadoNuevo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public string Usuario { get; set; } = string.Empty;
        public DateTime FechaRegistro { get; set; }
    }
}
