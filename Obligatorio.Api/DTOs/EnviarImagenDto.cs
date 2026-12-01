using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class EnviarImagenDto
    {
        public Guid ConversacionId { get; set; }
        [Required]
        [MinLength(1, ErrorMessage = "El contenido del mensaje no puede estar vacío.")]
        [MaxLength(1000, ErrorMessage = "El contenido del mensaje no puede exceder los 1000 caracteres.")]
        public string Mensaje { get; set; } = string.Empty;
    }
}
