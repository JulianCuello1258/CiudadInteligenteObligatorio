using System.ComponentModel.DataAnnotations;

namespace CiudadInteligenteObligatorio.DTOs
{
    // Se manda en POST api/reportes/{id}/avances como multipart, junto con las fotos (campo "fotos").
    // Tipo "Avance" = actualización del trabajo; "Informe" = informe de jornada.
    // El usuario que lo carga sale del token.
    public class AvanceCreateDto
    {
        [Required]
        [RegularExpression("^(Avance|Informe)$", ErrorMessage = "El tipo debe ser Avance o Informe")]
        public string Tipo { get; set; } = "Avance";

        [Required(ErrorMessage = "Describí el trabajo realizado")]
        [StringLength(2000, MinimumLength = 5, ErrorMessage = "La descripción debe tener entre 5 y 2000 caracteres")]
        public string Descripcion { get; set; } = "";

        [StringLength(2000, ErrorMessage = "Máximo 2000 caracteres")]
        public string Dificultades { get; set; } = "";

        // Cómo se abordaron (o se van a abordar) las dificultades. Obligatorio si hay dificultades.
        [StringLength(2000, ErrorMessage = "Máximo 2000 caracteres")]
        public string AbordajeDificultades { get; set; } = "";

        [StringLength(1000, ErrorMessage = "Máximo 1000 caracteres")]
        public string RecursosUsados { get; set; } = "";

        // Si el informe corrige uno anterior: el anterior no se borra, queda como versión vieja
        public int? ReemplazaAId { get; set; }
    }

    // Avance o informe que devuelve la API (viene dentro de ReporteReadDto.Avances)
    public class AvanceReadDto
    {
        public int Id { get; set; }
        public string Tipo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public string Dificultades { get; set; } = string.Empty;
        public string AbordajeDificultades { get; set; } = string.Empty;
        public string RecursosUsados { get; set; } = string.Empty;
        public int UsuarioId { get; set; }
        public string Usuario { get; set; } = string.Empty;
        public DateTime FechaRegistro { get; set; }
        public List<FotoDto> Fotos { get; set; } = new();

        // Versiones del informe: Version 1, 2, 3... ReemplazadoPorId != null = es una versión vieja
        public int Version { get; set; } = 1;
        public int? ReemplazaAId { get; set; }
        public int? ReemplazadoPorId { get; set; }
    }
}
