namespace CiudadInteligenteObligatorio.DTOs
{
    // Lo que devuelve la API al pedir un reporte (GET api/reportes/{id} y la búsqueda)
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

        // Datos del autor. Los reportes públicos NO muestran datos personales:
        // la API solo manda el nombre al administrador; Blazor además lo oculta a los demás.
        public string Autor { get; set; } = string.Empty;
        public int AutorId { get; set; }

        public DateTime FechaRegistro { get; set; }
        public DateTime? FechaSolucion { get; set; }

        // Lo indica el líder al marcar Solucionado: ¿el resultado fue el esperado?
        public bool? ResultadoEsperado { get; set; }

        public List<FotoDto> Fotos { get; set; } = new();
        public List<HistorialReporteReadDto> Historial { get; set; } = new();
        public List<RespuestaReadDto> Respuestas { get; set; } = new();

        public int? ObraId { get; set; }
        public string? Obra { get; set; }
        public List<EmpleadoAsignadoDto> Empleados { get; set; } = new();
        public List<RecursoAsignadoDto> Recursos { get; set; } = new();
        public List<AvanceReadDto> Avances { get; set; } = new();

        // Duplicados: si este es duplicado, ReportePrincipalId apunta al principal.
        // Si este es el principal, Duplicados tiene los números de los reportes vinculados.
        public int? ReportePrincipalId { get; set; }
        public List<int> Duplicados { get; set; } = new();

        // Tiempo desde que se creó hasta que se solucionó (null si todavía no se solucionó)
        public TimeSpan? TiempoResolucion => FechaSolucion.HasValue ? FechaSolucion.Value - FechaRegistro : null;
    }
}
