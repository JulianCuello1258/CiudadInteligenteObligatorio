using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class CambioEstadoDto
    {
        [Required(ErrorMessage = "El estado es obligatorio")]
        public string Estado { get; set; } = string.Empty;

        public string Motivo { get; set; } = string.Empty;
    }
}