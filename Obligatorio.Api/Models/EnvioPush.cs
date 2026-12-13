namespace Obligatorio.Api.Models
{
    // Ticket de cada envío a Expo (tabla push_notifications del ejemplo de la clase 11).
    // Un ticket "ok" solo dice que Expo lo recibió; el recibo se consulta después.
    public class EnvioPush
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public int DispositivoId { get; set; }
        public string? TicketId { get; set; }
        public string Estado { get; set; } = "PendienteRecibo"; // PendienteRecibo, Entregado, Error
        public string? CodigoError { get; set; }
        public string? MensajeError { get; set; }
        public DateTime Creado { get; set; }
        public DateTime? Revisado { get; set; }
    }
}
