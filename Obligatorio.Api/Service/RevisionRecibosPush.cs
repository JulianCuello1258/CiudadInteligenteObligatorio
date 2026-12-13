namespace Obligatorio.Api.Service
{
    // Tarea en segundo plano que revisa los recibos de Expo (jobs/checkPushReceipts.js del ejemplo de la clase 11)
    public class RevisionRecibosPush : BackgroundService
    {
        private static readonly TimeSpan Intervalo = TimeSpan.FromMinutes(15);
        private readonly IServiceScopeFactory _scopes;
        private readonly ILogger<RevisionRecibosPush> _log;

        public RevisionRecibosPush(IServiceScopeFactory scopes, ILogger<RevisionRecibosPush> log)
        {
            _scopes = scopes;
            _log = log;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            using var timer = new PeriodicTimer(Intervalo);
            while (await timer.WaitForNextTickAsync(stoppingToken))
            {
                try
                {
                    using var scope = _scopes.CreateScope();
                    await scope.ServiceProvider.GetRequiredService<PushService>().RevisarRecibosAsync(stoppingToken);
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    _log.LogWarning(ex, "No se pudieron revisar los recibos de las notificaciones push");
                }
            }
        }
    }
}
