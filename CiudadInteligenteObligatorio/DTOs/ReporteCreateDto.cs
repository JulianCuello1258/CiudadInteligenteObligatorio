using System.ComponentModel.DataAnnotations;

namespace CiudadInteligenteObligatorio.DTOs
{
    // Se manda en POST api/reportes. El autor no va: la API lo toma del token.
    public class ReporteCreateDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "Elige una categoría")]
        public int CategoriaId { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "Elige el tipo de problema")]
        public int TipoProblemaId { get; set; }

        [Required(ErrorMessage = "La descripción es obligatoria")]
        [StringLength(1000, MinimumLength = 10, ErrorMessage = "La descripción debe tener entre 10 y 1000 caracteres")]
        public string Descripcion { get; set; } = "";

        [Required(ErrorMessage = "La dirección es obligatoria")]
        [StringLength(200, MinimumLength = 3, ErrorMessage = "La dirección debe tener entre 3 y 200 caracteres")]
        public string Direccion { get; set; } = "";

        [Required(ErrorMessage = "Elegí la ubicación en el mapa")]
        [Range(-90, 90, ErrorMessage = "La latitud debe estar entre -90 y 90")]
        public double? Latitud { get; set; }

        [Required(ErrorMessage = "Elegí la ubicación en el mapa")]
        [Range(-180, 180, ErrorMessage = "La longitud debe estar entre -180 y 180")]
        public double? Longitud { get; set; }

        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string Razon { get; set; } = "";

    }
}
