namespace CiudadInteligenteObligatorio.Models
{
    // Listas fijas que usan los selects de las páginas.
    // IMPORTANTE: los textos tienen que ser EXACTAMENTE iguales a los que valida la API
    // (mayúsculas, tildes y espacios incluidos), si no la API devuelve 400.
    public static class CosasEstaticasUtiles
    {
        // Estados del reporte: Reportado -> En proceso -> Solucionado, o Rechazado.
        // Verificar y asignar no cambian el estado (quedan en el historial):
        // un reporte está verificado cuando ya tiene prioridad.
        public const string Reportado = "Reportado";
        public const string EnProceso = "En proceso";
        public const string Solucionado = "Solucionado";
        public const string Rechazado = "Rechazado";

        // Todos los estados (filtro del administrador)
        public static readonly List<string> EstadosReporte = new()
        {
            Reportado, EnProceso, Solucionado, Rechazado
        };

        // Los rechazados solo los ven los administradores y su autor en "Mis reportes"
        public static readonly List<string> EstadosPublicos = new()
        {
            Reportado, EnProceso, Solucionado
        };

        // Reportes asignados en los que todavía se está trabajando (tareas del empleado)
        public static readonly List<string> EstadosEnCurso = new()
        {
            Reportado, EnProceso
        };

        // Un reporte en estos estados ya no se puede editar (solo reabrir, si está Solucionado)
        public static bool EsFinal(string? estado)
        {
            return estado == Solucionado || estado == Rechazado;
        }

        public static readonly List<string> Prioridades = new()
        {
            "Alta", "Media", "Baja"
        };

        public static readonly List<string> Roles = new()
        {
            "Ciudadano", "Empleado", "Administrador"
        };

        public static readonly List<string> EstadosObra = new()
        {
            "Planificada", "En ejecución", "Finalizada"
        };

        public static readonly List<string> TiposRecurso = new()
        {
            "Vehículo", "Herramienta", "Maquinaria", "Equipamiento", "Material"
        };

        public static readonly List<string> EstadosRecurso = new()
        {
            "Disponible", "En uso", "En mantenimiento", "Inactivo"
        };

        // Lo que se puede auditar (campo "Cosa" del registro de auditoría)
        public static readonly List<string> EntidadesAuditadas = new()
        {
            "Reporte", "Usuario", "Obra", "Recurso"
        };
    }
}
