using System.ComponentModel.DataAnnotations;

namespace CiudadInteligenteObligatorio.DTOs
{
    // Se manda en PUT api/reportes/{id}/estado
    // Se usa para los cambios simples: Reportado -> "En proceso" (empleado asignado) y "Rechazado" (administrador, con motivo).
    // La API tiene que respetar el orden de los estados (no se puede saltear ninguno).
    public class CambioEstadoDto
    {
        [Required(ErrorMessage = "Elegí un estado")]
        public string Estado { get; set; } = "";

        [StringLength(1000, ErrorMessage = "Máximo 1000 caracteres")]
        public string Motivo { get; set; } = "";
    }
}
