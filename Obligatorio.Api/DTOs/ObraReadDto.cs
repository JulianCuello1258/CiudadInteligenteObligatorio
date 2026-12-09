namespace Obligatorio.Api.DTOs
{
    public class ObraReadDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string Ubicacion { get; set; } = string.Empty;
        public DateOnly FechaInicio { get; set; }
        public DateOnly FinEstimado { get; set; }
        public string Responsable { get; set; } = string.Empty;
        public string Estado { get; set; } = string.Empty;
        public List<ReporteReadDto> Reportes { get; set; } = new();
    }
}
