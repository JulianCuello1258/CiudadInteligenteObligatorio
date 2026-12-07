using System.ComponentModel.DataAnnotations;

namespace CiudadInteligenteObligatorio.DTOs
{
    // El administrador verifica un reporte nuevo (sigue "Reportado"; queda verificado al tener prioridad).
    // Confirma o corrige la categoría y el tipo, y define la prioridad.
    // Se manda en POST api/reportes/{id}/verificacion
    // La API tiene que rechazarlo (400) si queda alguna foto sin verificar.
    public class VerificacionDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "Elegí la categoría")]
        public int CategoriaId { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "Elegí el tipo de problema")]
        public int TipoProblemaId { get; set; }

        [Required(ErrorMessage = "Elegí la prioridad")]
        [RegularExpression("^(Alta|Media|Baja)$", ErrorMessage = "La prioridad debe ser Alta, Media o Baja")]
        public string Prioridad { get; set; } = "";
    }

    // El líder (o un administrador) marca el reporte como Solucionado.
    // Se manda en POST api/reportes/{id}/solucion como multipart junto con las fotos del resultado
    // (campos: resultadoEsperado, comentario, fotos). Es obligatoria al menos una foto.
    public class SolucionDto
    {
        [Required(ErrorMessage = "Indicá si el resultado fue el esperado")]
        public bool? ResultadoEsperado { get; set; }

        [StringLength(1000, ErrorMessage = "Máximo 1000 caracteres")]
        public string Comentario { get; set; } = "";
    }

    // El ciudadano que creó el reporte (o un administrador) confirma la solución o reabre el reporte.
    // Se manda en POST api/reportes/{id}/confirmacion
    //  - Solucionado = true  -> sigue "Solucionado" y la confirmación queda en el historial
    //  - Solucionado = false -> vuelve a "En proceso", marcado como reabierto. El motivo es obligatorio.
    public class ConfirmacionSolucionDto
    {
        public bool Solucionado { get; set; }

        [StringLength(500, ErrorMessage = "Máximo 500 caracteres")]
        public string Motivo { get; set; } = "";
    }

    // El administrador marca un reporte como duplicado de otro (mismo problema, mismo lugar).
    // Se manda en POST api/reportes/{id}/duplicado
    // El reporte queda vinculado al principal (ReportePrincipalId) y no se borra.
    public class MarcarDuplicadoDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "Ingresá el número del reporte principal")]
        public int ReportePrincipalId { get; set; }
    }
}
