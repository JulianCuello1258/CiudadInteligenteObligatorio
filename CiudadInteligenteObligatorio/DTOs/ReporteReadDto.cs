namespace CiudadInteligenteObligatorio.DTOs
{
    public class ReporteReadDto
    {
        public int Id { get; set; }
        public int CategoriaId { get; set; }
        public string Categoria { get; set; } = string.Empty;
        public string TipoProblema { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public string Direccion { get; set; } = string.Empty;
        public string Barrio { get; set; } = string.Empty;
        public double? Latitud { get; set; }
        public double? Longitud { get; set; }
        public string Razon { get; set; } = string.Empty;
        public string Prioridad { get; set; } = string.Empty;
        public string Estado { get; set; } = string.Empty;
        public bool Reabierto { get; set; }
        public string MotivoRechazo { get; set; } = string.Empty;
        public string Autor { get; set; } = string.Empty;
        public DateTime FechaRegistro { get; set; }
        public DateTime? FechaSolucion { get; set; }
        public List<string> Fotos { get; set; } = new();
        public List<HistorialReporteReadDto> Historial { get; set; } = new();
    }
}
