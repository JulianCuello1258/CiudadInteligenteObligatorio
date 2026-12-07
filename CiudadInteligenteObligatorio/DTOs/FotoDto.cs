namespace CiudadInteligenteObligatorio.DTOs
{
    // Una foto de un reporte o de un avance (viene dentro de ReporteReadDto.Fotos y AvanceReadDto.Fotos).
    // Las fotos son evidencia: no se borran y guardan autor, fecha y ubicación.
    // Quedan "sin verificar" hasta que un administrador las revisa.
    public class FotoDto
    {
        public int Id { get; set; }
        public string Url { get; set; } = string.Empty;
        public bool Verificada { get; set; }
        public string Autor { get; set; } = string.Empty;
        public DateTime FechaRegistro { get; set; }
        public double? Latitud { get; set; }
        public double? Longitud { get; set; }
    }
}
