using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class RecursoUpdateDto
    {
        [Required, StringLength(100)]
        public string Nombre { get; set; } = string.Empty;
        [Required]
        public string Tipo { get; set; } = string.Empty;
        [Required]
        public string Estado { get; set; } = string.Empty;
        [StringLength(500)]
        public string Descripcion { get; set; } = string.Empty;
    }
}