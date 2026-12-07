namespace CiudadInteligenteObligatorio.DTOs
{
    // Lo que devuelve GET api/estadisticas?fechaDesde=&fechaHasta=
    public class EstadisticasDto
    {
        public int TotalReportes { get; set; }
        public int Pendientes { get; set; }       // Reportado + Verificado
        public int EnCurso { get; set; }          // Asignado + En reparación
        public int Solucionados { get; set; }     // Solucionado + Verificado como resuelto
        public int Rechazados { get; set; }
        public int ObrasActivas { get; set; }
        public int RecursosEnUso { get; set; }
        public int EmpleadosDisponibles { get; set; }   // empleados activos sin tareas en curso
        public double PromedioDiasResolucion { get; set; }

        public List<DatoEstadisticoDto> PorCategoria { get; set; } = new();
        public List<DatoEstadisticoDto> PorEstado { get; set; } = new();
        public List<DatoEstadisticoDto> PorPrioridad { get; set; } = new();

        // Tiempo promedio de resolución (en días) de cada categoría
        public List<DatoPromedioDto> PromedioPorCategoria { get; set; } = new();
    }

    // Un par "nombre - cantidad" (ej: "Alumbrado" - 12)
    public class DatoEstadisticoDto
    {
        public string Nombre { get; set; } = string.Empty;
        public int Cantidad { get; set; }
    }

    // Un par "nombre - días promedio" (ej: "Alumbrado" - 3.5)
    public class DatoPromedioDto
    {
        public string Nombre { get; set; } = string.Empty;
        public double Dias { get; set; }
    }
}
