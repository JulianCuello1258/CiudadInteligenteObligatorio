using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class UsuarioUpdateDto
    {
        [Required, StringLength(100)]
        public string Nombre { get; set; } = string.Empty;

        [Required]
        public string Rol { get; set; } = string.Empty;

        [StringLength(100)]
        public string Area { get; set; } = string.Empty;

        [StringLength(100)]
        public string Cargo { get; set; } = string.Empty;

        public bool Activo { get; set; } = true;
    }
}
