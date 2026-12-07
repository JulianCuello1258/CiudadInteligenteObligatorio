using System.ComponentModel.DataAnnotations;

namespace CiudadInteligenteObligatorio.DTOs
{
    // Respuesta del administrador al ciudadano sobre su reporte (viene en ReporteReadDto.Respuestas)
    public class RespuestaReadDto
    {
        public int Id { get; set; }
        public string Mensaje { get; set; } = string.Empty;
        public string Usuario { get; set; } = string.Empty;
        public DateTime FechaRegistro { get; set; }
    }

    // Se manda en POST api/reportes/{id}/respuestas
    public class RespuestaCreateDto
    {
        [Required(ErrorMessage = "Escribí la respuesta")]
        [StringLength(1000, MinimumLength = 3, ErrorMessage = "La respuesta debe tener entre 3 y 1000 caracteres")]
        public string Mensaje { get; set; } = "";
    }
}
