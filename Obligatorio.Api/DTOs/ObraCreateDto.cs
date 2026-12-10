using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class ObraCreateDto
    {
        [Required(ErrorMessage = "El nombre es obligatorio")]
        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string Nombre { get; set; } = string.Empty;

        [Required(ErrorMessage = "La ubicación es obligatoria")]
        [StringLength(200, ErrorMessage = "Máximo 200 caracteres")]
        public string Ubicacion { get; set; } = string.Empty;

        public DateOnly FechaInicio { get; set; }
        public DateOnly FinEstimado { get; set; }

        [Required(ErrorMessage = "El responsable es obligatorio")]
        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string Responsable { get; set; } = string.Empty;

        [Required(ErrorMessage = "El estado es obligatorio")]
        [RegularExpression("^(Planificada|En ejecución|Finalizada)$", ErrorMessage = "Estado no válido")]
        public string Estado { get; set; } = "Planificada";
    }
}
