namespace Obligatorio.Api.Models
{
    public class Obra
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string Ubicacion { get; set; } = string.Empty;
        // DateTime y no DateOnly: el proveedor MySql.EntityFrameworkCore no puede leer DateOnly.
        // La columna sigue siendo "date" (ver AppDbContext) y los DTOs siguen usando DateOnly.
        public DateTime FechaInicio { get; set; }
        public DateTime FinEstimado { get; set; }
        public string Responsable  { get; set; } = string.Empty;
        public string Estado { get; set; } = "Planificada";
        public List<Reporte> Reportes { get; set; } = new();
    }
}