using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class UsuarioCreateDto
    {
        [Required, StringLength(50)]
        public string Nombre { get; set; } = string.Empty;
        [Required,EmailAddress]
        public string Email { get; set; } = string.Empty;
        [Required, MinLength(8), MaxLength(30)]
        public string Password { get; set; } = string.Empty;
        [Required]
        public string Rol { get; set; } = string.Empty;
        [Required, StringLength(100)]
        public string Area { get; set; } = string.Empty;
        [StringLength(100)]
        public string Cargo { get; set; } = string.Empty;
    }
}
