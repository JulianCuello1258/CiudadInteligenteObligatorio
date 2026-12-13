namespace Obligatorio.Api.Models
{
    // Token de Expo Push de un celular (clase 11, tabla push_tokens del ejemplo SIGMA Push Real).
    // El usuario sale del JWT. Si Expo responde DeviceNotRegistered se desactiva, no se borra.
    public class DispositivoPush
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public string Token { get; set; } = string.Empty;
        public string Plataforma { get; set; } = string.Empty;
        public bool Activo { get; set; } = true;
        public DateTime UltimaVez { get; set; }
        public DateTime? InvalidadoEn { get; set; }
        public DateTime Creado { get; set; }
    }
}
