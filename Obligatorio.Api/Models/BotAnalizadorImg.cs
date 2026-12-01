namespace Obligatorio.Api.Models
{
    public class BotAnalizadorImg
    {
        public int Id { get; set; }

        public Guid ConversacionId { get; set; }

        public string Rol { get; set; } = string.Empty;

        public string Contenido { get; set; } = string.Empty;

        public DateTime Fecha { get; set; } = DateTime.UtcNow;
    }
}