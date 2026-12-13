namespace Obligatorio.Api.Models
{
    // Respuesta guardada de una operación que llegó con el encabezado X-Idempotency-Key.
    // Si la app reintenta la misma operación (por ejemplo, desde la cola sin conexión),
    // se devuelve esta respuesta en lugar de crear un duplicado.
    public class OperacionIdempotente
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public string Clave { get; set; } = string.Empty;
        public int CodigoEstado { get; set; }
        public string Respuesta { get; set; } = string.Empty;
        public DateTime Fecha { get; set; }
    }
}
