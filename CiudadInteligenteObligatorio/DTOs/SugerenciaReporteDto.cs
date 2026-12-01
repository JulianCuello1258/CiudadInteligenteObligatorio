namespace CiudadInteligenteObligatorio.DTOs
{
    public class SugerenciaReporteDto
    {
        public int? CategoriaId { get; set; }
        public int? TipoProblemaId { get; set; }
        public string? Descripcion { get; set; }
        public string? Prioridad { get; set; }
    }
}
