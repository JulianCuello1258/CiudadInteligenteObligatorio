namespace Obligatorio.Api.DTOs
{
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
        public List<FotoReadDto> Fotos { get; set; } = new();

        public int Version { get; set; } = 1;
        public int? ReemplazaAId { get; set; }
        public int? ReemplazadoPorId { get; set; }
    }
}
