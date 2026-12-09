namespace Obligatorio.Api.DTOs
{
    public class AsignacionCreateDto
    {
        public List<int> EmpleadoIds { get; set; } = new();
        public int? LiderId { get; set; }
        public List<int> RecursoIds { get; set; } = new();
    }

    public class EmpleadoAsignadoDto
    {
        public int EmpleadoId { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public bool EsLider { get; set; }
    }

    public class RecursoAsignadoDto
    {
        public int RecursoId { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string Tipo { get; set; } = string.Empty;
    }
}
