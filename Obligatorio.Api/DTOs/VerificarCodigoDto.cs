using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class VerificarCodigoDto
    {
        [Required(ErrorMessage = "El correo es obligatorio")]
        [EmailAddress(ErrorMessage = "Correo no válido")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "El código es obligatorio")]
        [StringLength(6, MinimumLength = 6, ErrorMessage = "El código tiene 6 caracteres")]
        public string Codigo { get; set; } = string.Empty;
    }
}
