using System.ComponentModel.DataAnnotations;

namespace CiudadInteligenteObligatorio.DTOs
{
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

        [Range(1, int.MaxValue, ErrorMessage = "Elige un barrio")]
        public int BarrioId { get; set; }

        public double? Latitud { get; set; }
        public double? Longitud { get; set; }

        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string Razon { get; set; } = "";

        // TEMPORAL: usuario de prueba (Id = 1) hasta que exista el login
        public int AutorId { get; set; } = 1;
    }
}
