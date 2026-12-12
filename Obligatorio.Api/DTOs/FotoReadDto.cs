namespace Obligatorio.Api.DTOs
{
    // Una foto de un reporte. Es evidencia: guarda quién la subió, cuándo y dónde.
    // Queda "sin verificar" hasta que la revisa un administrador.
    public class FotoReadDto
    {
        public int Id { get; set; }
        public string Url { get; set; } = string.Empty;
        public bool Verificada { get; set; }
        public int UsuarioId { get; set; }
        public string Autor { get; set; } = string.Empty;
        public DateTime FechaRegistro { get; set; }
        public double? Latitud { get; set; }
        public double? Longitud { get; set; }
    }
}
