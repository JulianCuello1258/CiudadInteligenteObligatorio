using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    // Notificaciones push con la Expo Push API (clase 11, pushService.js del ejemplo SIGMA Push Real).
    // Expo se encarga de llegar a FCM (Android) y APNs (iOS) con las credenciales subidas a EAS.
    public class PushService
    {
        private const string UrlEnvio = "https://exp.host/--/api/v2/push/send";
        private const string UrlRecibos = "https://exp.host/--/api/v2/push/getReceipts";
        public const string Canal = "reportes"; // mismo canal que crea la app en Android

        private readonly HttpClient _http;
        private readonly AppDbContext _db;
        private readonly ILogger<PushService> _log;

        public PushService(HttpClient http, AppDbContext db, ILogger<PushService> log)
        {
            _http = http;
            _http.Timeout = TimeSpan.FromSeconds(10);
            _db = db;
            _log = log;
        }

        // Alta o actualización del token (upsert, como ON DUPLICATE KEY UPDATE del ejemplo)
        public async Task RegistrarAsync(int usuarioId, string token, string plataforma)
        {
            var ahora = DateTime.UtcNow;
            var existente = await _db.DispositivosPush.FirstOrDefaultAsync(d => d.Token == token);

            if (existente == null)
            {
                _db.DispositivosPush.Add(new DispositivoPush
                {
                    UsuarioId = usuarioId,
                    Token = token,
                    Plataforma = plataforma,
                    UltimaVez = ahora,
                    Creado = ahora
                });
            }
            else
            {
                // El mismo celular ahora lo usa otra persona: el token pasa al usuario actual
                existente.UsuarioId = usuarioId;
                existente.Plataforma = plataforma;
                existente.Activo = true;
                existente.InvalidadoEn = null;
                existente.UltimaVez = ahora;
            }

            await _db.SaveChangesAsync();
        }

        public async Task DesactivarAsync(int? usuarioId, string token)
        {
            await _db.DispositivosPush
                .Where(d => d.Token == token && (usuarioId == null || d.UsuarioId == usuarioId))
                .ExecuteUpdateAsync(s => s
                    .SetProperty(d => d.Activo, false)
                    .SetProperty(d => d.InvalidadoEn, DateTime.UtcNow));
        }

        public async Task<List<int>> AdministradoresAsync()
        {
            return await _db.Usuarios
                .Where(u => u.Rol == "Administrador" && u.Activo)
                .Select(u => u.Id)
                .ToListAsync();
        }

        // Manda el aviso a todos los celulares activos de esos usuarios.
        // Nunca tira excepción: si Expo no responde, la operación del usuario no debe fallar.
        public async Task EnviarAsync(IEnumerable<int> usuarioIds, string titulo, string cuerpo, string ruta)
        {
            try
            {
                var ids = usuarioIds.Distinct().ToList();
                if (ids.Count == 0) return;

                var dispositivos = await _db.DispositivosPush
                    .Where(d => d.Activo && ids.Contains(d.UsuarioId))
                    .ToListAsync();
                if (dispositivos.Count == 0) return;

                // Límites de Expo (guía push, lámina 11): hasta 100 mensajes por pedido
                foreach (var lote in dispositivos.Chunk(100))
                {
                    var mensajes = lote.Select(d => new
                    {
                        to = d.Token,
                        title = titulo,
                        body = cuerpo,
                        sound = "default",
                        priority = "high",
                        channelId = Canal,
                        data = new { ruta }
                    });

                    var respuesta = await EnviarConReintentosAsync(mensajes);

                    using var json = JsonDocument.Parse(await respuesta.Content.ReadAsStringAsync());
                    var tickets = json.RootElement.GetProperty("data").EnumerateArray().ToList();

                    for (var i = 0; i < lote.Length && i < tickets.Count; i++)
                    {
                        GuardarTicket(lote[i], tickets[i]);
                    }
                }

                await _db.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                _log.LogWarning(ex, "No se pudo enviar la notificación push \"{Titulo}\"", titulo);
            }
        }

        // Si Expo responde 429 o 5xx se reintenta con espera creciente (1 s, 2 s, 4 s), como pide la guía de push
        private async Task<HttpResponseMessage> EnviarConReintentosAsync(object mensajes)
        {
            for (var intento = 0; ; intento++)
            {
                var respuesta = await _http.PostAsJsonAsync(UrlEnvio, mensajes);
                var reintentable = (int)respuesta.StatusCode == 429 || (int)respuesta.StatusCode >= 500;
                if (!reintentable || intento == 3)
                {
                    respuesta.EnsureSuccessStatusCode();
                    return respuesta;
                }

                respuesta.Dispose();
                await Task.Delay(TimeSpan.FromSeconds(Math.Pow(2, intento)));
            }
        }

        private void GuardarTicket(DispositivoPush dispositivo, JsonElement ticket)
        {
            var ok = ticket.GetProperty("status").GetString() == "ok";
            var codigo = CodigoDeError(ticket);

            _db.EnviosPush.Add(new EnvioPush
            {
                UsuarioId = dispositivo.UsuarioId,
                DispositivoId = dispositivo.Id,
                TicketId = ok ? ticket.GetProperty("id").GetString() : null,
                Estado = ok ? "PendienteRecibo" : "Error",
                CodigoError = codigo,
                MensajeError = ok ? null : ticket.GetProperty("message").GetString(),
                Creado = DateTime.UtcNow
            });

            if (codigo == "DeviceNotRegistered")
            {
                Invalidar(dispositivo);
            }
        }

        // Consulta los recibos de los tickets pendientes (unos 15 minutos después del envío)
        public async Task RevisarRecibosAsync(CancellationToken ct)
        {
            var limite = DateTime.UtcNow.AddMinutes(-15);
            var pendientes = await _db.EnviosPush
                .Where(e => e.Estado == "PendienteRecibo" && e.TicketId != null && e.Creado <= limite)
                .OrderBy(e => e.Id)
                .Take(1000)
                .ToListAsync(ct);

            foreach (var lote in pendientes.Chunk(100))
            {
                var respuesta = await _http.PostAsJsonAsync(UrlRecibos, new { ids = lote.Select(e => e.TicketId) }, ct);
                respuesta.EnsureSuccessStatusCode();

                using var json = JsonDocument.Parse(await respuesta.Content.ReadAsStringAsync(ct));
                var recibos = json.RootElement.GetProperty("data");

                foreach (var envio in lote)
                {
                    if (!recibos.TryGetProperty(envio.TicketId!, out var recibo)) continue;

                    envio.Revisado = DateTime.UtcNow;
                    if (recibo.GetProperty("status").GetString() == "ok")
                    {
                        envio.Estado = "Entregado";
                        continue;
                    }

                    envio.Estado = "Error";
                    envio.CodigoError = CodigoDeError(recibo);
                    envio.MensajeError = recibo.TryGetProperty("message", out var m) ? m.GetString() : null;

                    if (envio.CodigoError == "DeviceNotRegistered")
                    {
                        var dispositivo = await _db.DispositivosPush.FindAsync(new object[] { envio.DispositivoId }, ct);
                        if (dispositivo != null) Invalidar(dispositivo);
                    }
                }
            }

            await _db.SaveChangesAsync(ct);
        }

        private static string? CodigoDeError(JsonElement elemento)
        {
            return elemento.TryGetProperty("details", out var d) && d.TryGetProperty("error", out var e)
                ? e.GetString()
                : null;
        }

        // DeviceNotRegistered: se desactiva el token, no se borra al usuario (guía push, lámina 11)
        private static void Invalidar(DispositivoPush dispositivo)
        {
            dispositivo.Activo = false;
            dispositivo.InvalidadoEn = DateTime.UtcNow;
        }
    }
}
