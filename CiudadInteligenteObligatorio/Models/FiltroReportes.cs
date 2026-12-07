using System.ComponentModel.DataAnnotations;

namespace CiudadInteligenteObligatorio.Models
{
    // Filtros de la búsqueda de reportes (se mandan como query string a api/reportes/buscar)
    public class FiltroReportes
    {
        public int? CategoriaId { get; set; }
        public string? Estado { get; set; }
        [RegularExpression("^(Alta|Media|Baja)$", ErrorMessage = "Prioridad no válida")]
        public string? Prioridad { get; set; }
        public DateOnly? FechaDesde { get; set; }
        public DateOnly? FechaHasta { get; set; }

        // Reportes creados por este usuario (Mis reportes). La API ya lo soporta.
        public int? AutorId { get; set; }

        // Reportes asignados a este empleado (Mis tareas). La API tiene que agregar este filtro.
        public int? EmpleadoId { get; set; }

        // Orden: "fecha", "estado" o "categoria". Se puede combinar con los filtros.
        public string OrdenarPor { get; set; } = "fecha";
        public bool Descendente { get; set; } = true;

        public int Pagina { get; set; } = 1;
        public int Tamanio { get; set; } = 10;
    }
}
