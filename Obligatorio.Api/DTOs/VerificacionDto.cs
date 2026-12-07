using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class VerificacionDto
    {
        [Range (1, int.MaxValue, ErrorMessage = "Elija una categoría")]
        public int CategoriaId { get; set; }
        [Range(1, int.MaxValue, ErrorMessage = "Elija un tipo de problema")]
        public int TipoProblemaId { get; set; }
        [Required(ErrorMessage = "La prioridad es obligatoria")]
        public string Prioridad { get; set; } = string.Empty;
    }
}
