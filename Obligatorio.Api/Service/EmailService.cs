using System.Net;
using System.Net.Mail;
using Obligatorio.Api.Interfaces;

namespace Obligatorio.Api.Service
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _config;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IConfiguration config, ILogger<EmailService> logger)
        {
            _config = config;
            _logger = logger;
        }

        public async Task EnviarCodigoVerificacionAsync(string emailDestino, string nombre, string codigo)
        {
            var host = _config["SMTP_HOST"];
            var user = _config["SMTP_USER"];
            var pass = _config["SMTP_PASS"];
            var from = _config["SMTP_FROM"] ?? user;

            if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(user) || string.IsNullOrWhiteSpace(pass) || string.IsNullOrWhiteSpace(from))
            {
                _logger.LogWarning(
                    "SMTP no configurado. Código de verificación para {Email}: {Codigo} (válido por 10 minutos)",
                    emailDestino,
                    codigo);
                return;
            }

            var port = int.TryParse(_config["SMTP_PORT"], out var p) ? p : 587;

            using var cliente = new SmtpClient(host, port)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(user, pass)
            };

            using var mensaje = new MailMessage(from, emailDestino)
            {
                Subject = "Código de acceso - Colonia Ciudad Inteligente",
                Body = $"Hola {nombre},\n\nTu código de verificación para ingresar como Administrador es: {codigo}\n\nEste código vence en 10 minutos."
            };

            await cliente.SendMailAsync(mensaje);
        }
    }
}
