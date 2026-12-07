using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class ReporteCreateDto
    {
        [Range (1, int.MaxValue, ErrorMessage = "Elige una categoría")]
        public int CategoriaId { get; set; }
        [Range (1, int.MaxValue, ErrorMessage = "Elige un tipo de problema")]
        public int TipoProblemaId { get; set; }
        [Required(ErrorMessage = "La descripción es obligatoria")]
        [MaxLength(1000, ErrorMessage = "La descripción debe tener máximo 1000 caracteres")]
        [MinLength(10, ErrorMessage = "La descripción debe tener mínimo 10 caracteres")]
        public string Descripcion { get; set; } = string.Empty;
        [Required(ErrorMessage = "La dirección es obligatoria")]
        [MaxLength(200, ErrorMessage = "La dirección debe tener máximo 200 caracteres")]
        [MinLength(3, ErrorMessage = "La dirección debe tener mínimo 3 caracteres")]
        public string Direccion { get; set; } = string.Empty;
        [Required(ErrorMessage = "La latitud es obligatoria")]
        [Range(-90, 90, ErrorMessage = "La latitud debe estar entre -90 y 90")]
        public double? Latitud { get; set; }
        [Required(ErrorMessage = "La longitud es obligatoria")]
        [Range(-180, 180, ErrorMessage = "La longitud debe estar entre -180 y 180")]
        public double? Longitud { get; set; }
        [MaxLength(100, ErrorMessage = "La razón debe tener máximo 100 caracteres")]
        public string Razon { get; set; } = string.Empty;
    }
}
