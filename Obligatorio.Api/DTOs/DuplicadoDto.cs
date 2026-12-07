using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class DuplicadoDto
    {
        [Range (1, int.MaxValue, ErrorMessage = "Ingrese el número del reporte principal")]
        public int ReportePrincipalId { get; set; }
    }
}
