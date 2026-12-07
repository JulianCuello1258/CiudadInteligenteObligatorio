using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class RespuestaCreateDto
    {
        [Required(ErrorMessage = "Campo obligatorio")]
        [StringLength(1000, ErrorMessage = "El mensaje no puede superar los 1000 caracteres")]
        public string Mensaje { get; set; } = string.Empty;

    }

    public class RespuestaReadDto
    {
        public int Id { get; set; }
        public string Mensaje { get; set; } = string.Empty;
        public string Usuario { get; set; } = string.Empty;
        public DateTime FechaRegistro { get; set; }
    }
}
