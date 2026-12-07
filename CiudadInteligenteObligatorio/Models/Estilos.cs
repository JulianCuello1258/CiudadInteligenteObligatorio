namespace CiudadInteligenteObligatorio.Models
{
    // Devuelve las clases CSS (de app.css) según el estado o la prioridad,
    // así cada estado tiene su color en todas las pantallas.
    // Ej: Estilos.Estado("En proceso") -> "inst-status-pill estado-en-proceso"
    public static class Estilos
    {
        public static string Estado(string? estado)
        {
            return "inst-status-pill estado-" + Slug(estado);
        }

        public static string Prioridad(string? prioridad)
        {
            return "inst-priority prioridad-" + Slug(prioridad);
        }

        public static string Activo(bool activo)
        {
            return activo ? "inst-status-pill estado-activo" : "inst-status-pill estado-inactivo";
        }

        // Iniciales para el avatar: "Ana Pérez" -> "AP"
        public static string Iniciales(string? nombre)
        {
            if (string.IsNullOrWhiteSpace(nombre))
            {
                return "?";
            }
            var partes = nombre.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            var iniciales = partes.Length == 1
                ? partes[0].Substring(0, 1)
                : partes[0].Substring(0, 1) + partes[^1].Substring(0, 1);
            return iniciales.ToUpperInvariant();
        }

        // Tiempo legible: "3 días y 4 horas", "5 horas", "20 minutos"
        public static string Duracion(TimeSpan tiempo)
        {
            if (tiempo.TotalDays >= 1)
            {
                var dias = (int)tiempo.TotalDays;
                return $"{dias} {(dias == 1 ? "día" : "días")} y {tiempo.Hours} {(tiempo.Hours == 1 ? "hora" : "horas")}";
            }
            if (tiempo.TotalHours >= 1)
            {
                var horas = (int)tiempo.TotalHours;
                return $"{horas} {(horas == 1 ? "hora" : "horas")}";
            }
            return $"{Math.Max(1, (int)tiempo.TotalMinutes)} minutos";
        }

        // "En ejecución" -> "en-ejecucion"
        private static string Slug(string? texto)
        {
            if (string.IsNullOrWhiteSpace(texto))
            {
                return "ninguno";
            }
            return texto.Trim().ToLowerInvariant()
                .Replace("á", "a").Replace("é", "e").Replace("í", "i")
                .Replace("ó", "o").Replace("ú", "u")
                .Replace(' ', '-');
        }
    }
}
