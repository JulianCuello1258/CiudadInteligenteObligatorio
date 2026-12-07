namespace Obligatorio.Api.DTOs
{
    public class RecursoReadDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string Tipo { get; set; } = string.Empty;
        public string Estado { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        // En cual reporte se está usando (solo si esta en uso)
        public int? ReporteId { get; set; }
    }
}