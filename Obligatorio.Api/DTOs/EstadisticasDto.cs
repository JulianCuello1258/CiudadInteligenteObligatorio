namespace Obligatorio.Api.DTOs
{
    public class EstadisticasDto
    {
        public int TotalReportes { get; set; }
        public int Pendientes { get; set; }
        public int EnCurso { get; set; }
        public int Solucionados { get; set; }
        public int Rechazados { get; set; }
        public int ObrasActivas { get; set; }
        public int RecursosEnUso { get; set; }
        public int EmpleadosDisponibles { get; set; }
        public double PromedioDiasResolucion { get; set; }

        public List<DatoEstadisticoDto> PorCategoria { get; set; } = new();
        public List<DatoEstadisticoDto> PorEstado { get; set; } = new();
        public List<DatoEstadisticoDto> PorPrioridad { get; set; } = new();
        public List<DatoPromedioDto> PromedioPorCategoria { get; set; } = new();
    }
}
