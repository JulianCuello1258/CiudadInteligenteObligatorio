using Obligatorio.Api.Interfaces;
using System.Net;
using System.Net.Mail;

namespace Obligatorio.Api.Service
{
    public class EmailService : IEmailService
    {
        private readonly string? _host;
        private readonly string? _user;
        private readonly string? _pass;
        private readonly string? _from;
        private readonly int _port;

        public EmailService(IConfiguration config)
        {
            _host = config["SMTP_HOST"];
            _user = config["SMTP_USER"];
            _pass = config["SMTP_PASS"];
            _from = config["SMTP_FROM"] ?? _user;
            _port = int.TryParse(config["SMTP_PORT"], out var puerto) ? puerto : 587;
        }

        public async Task EnviarCodigoVerificacionAsync(string emailDestino, string nombre, string codigo)
        {
            // Sin SMTP configurado el código se muestra en la consola de la API
            if (string.IsNullOrWhiteSpace(_host) ||
                string.IsNullOrWhiteSpace(_user) ||
                string.IsNullOrWhiteSpace(_pass) ||
                string.IsNullOrWhiteSpace(_from))
            {
                Console.WriteLine($"Código de verificación para {emailDestino}: {codigo} (válido por 10 minutos)");
                return;
            }

            using var cliente = new SmtpClient(_host, _port)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(_user, _pass)
            };

            using var mensaje = new MailMessage(_from, emailDestino)
            {
                Subject = "Código de acceso - Colonia Ciudad Inteligente",
                Body = $"Hola {nombre},\n\nTu código de verificación para ingresar como Administrador es: {codigo}\n\nEste código vence en 10 minutos."
            };

            await cliente.SendMailAsync(mensaje);
        }
    }
}
