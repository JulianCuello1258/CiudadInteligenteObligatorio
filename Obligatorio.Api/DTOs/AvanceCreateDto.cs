using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class AvanceCreateDto
    {
        [Required]
        [RegularExpression("^(Avance|Informe)$", ErrorMessage = "El tipo debe ser Avance o Informe")]
        public string Tipo { get; set; } = "Avance";

        [Required(ErrorMessage = "Describí el trabajo realizado")]
        [StringLength(2000, MinimumLength = 5, ErrorMessage = "La descripción debe tener entre 5 y 2000 caracteres")]
        public string Descripcion { get; set; } = string.Empty;

        [StringLength(2000, ErrorMessage = "Máximo 2000 caracteres")]
        public string Dificultades { get; set; } = string.Empty;

        [StringLength(2000, ErrorMessage = "Máximo 2000 caracteres")]
        public string AbordajeDificultades { get; set; } = string.Empty;

        [StringLength(1000, ErrorMessage = "Máximo 1000 caracteres")]
        public string RecursosUsados { get; set; } = string.Empty;

        public int? ReemplazaAId { get; set; }
    }
}
