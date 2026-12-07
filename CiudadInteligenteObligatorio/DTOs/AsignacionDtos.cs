namespace CiudadInteligenteObligatorio.DTOs
{
    // Se manda en POST api/reportes/{id}/asignacion
    public class AsignacionCreateDto
    {
        public List<int> EmpleadoIds { get; set; } = new();
        public int? LiderId { get; set; }
        public List<int> RecursoIds { get; set; } = new();
    }

    // Empleado asignado a un reporte (viene dentro de ReporteReadDto.Empleados)
    public class EmpleadoAsignadoDto
    {
        public int EmpleadoId { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public bool EsLider { get; set; }
    }

    // Recurso asignado a un reporte (viene dentro de ReporteReadDto.Recursos)
    public class RecursoAsignadoDto
    {
        public int RecursoId { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string Tipo { get; set; } = string.Empty;
    }
}
