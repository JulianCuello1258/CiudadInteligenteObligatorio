using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class ConfirmacionSolucionDto
    {
        public bool Solucionado { get; set; }

        [StringLength(500, ErrorMessage = "Máximo 500 caracteres")]
        public string Motivo { get; set; } = string.Empty;
    }
}
