using System.ComponentModel.DataAnnotations;

namespace CiudadInteligenteObligatorio.Models
{
    public class FiltroReportes
    {
        public int? CategoriaId { get; set; }
        public int? BarrioId { get; set; }
        public string? Estado { get; set; }
        [RegularExpression("^(Alta|Media|Baja)$", ErrorMessage = "Prioridad no válida")]
        public string? Prioridad { get; set; }
        public DateOnly? FechaDesde { get; set; }
        public DateOnly? FechaHasta { get; set; }
        public int Pagina { get; set; } = 1;
        public int Tamanio { get; set; } = 10;
    }
}
