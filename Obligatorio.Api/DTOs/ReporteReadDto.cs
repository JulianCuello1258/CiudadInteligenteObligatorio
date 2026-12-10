namespace Obligatorio.Api.DTOs
{
    public class ReporteReadDto
    {
        public int Id { get; set; }
        public int CategoriaId { get; set; }
        public string Categoria { get; set; } = string.Empty;
        public int TipoProblemaId { get; set; }
        public string TipoProblema { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public string Direccion { get; set; } = string.Empty;

        public double? Latitud { get; set; }
        public double? Longitud { get; set; }
        public string Razon { get; set; } = string.Empty;
        public string Prioridad { get; set; } = string.Empty;
        public string Estado { get; set; } = string.Empty;
        public bool Reabierto { get; set; }
        public string MotivoRechazo { get; set; } = string.Empty;

        public string Autor { get; set; } = string.Empty;
        public int AutorId { get; set; }

        public DateTime FechaRegistro { get; set; }
        public DateTime? FechaSolucion { get; set; }
        public bool? ResultadoEsperado { get; set; }
        public int? ReportePrincipalId { get; set; }
        public int? ObraId { get; set; }
        public string? Obra { get; set; }

        public List<RespuestaReadDto> Respuestas { get; set; } = new();
        public List<int> Duplicados { get; set; } = new();
        public List<FotoReadDto> Fotos { get; set; } = new();
        public List<HistorialReporteReadDto> Historial { get; set; } = new();
        public List<EmpleadoAsignadoDto> Empleados { get; set; } = new();
        public List<RecursoAsignadoDto> Recursos { get; set; } = new();
        public List<AvanceReadDto> Avances { get; set; } = new();
    }
}
