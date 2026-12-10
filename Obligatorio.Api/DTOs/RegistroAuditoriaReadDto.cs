namespace Obligatorio.Api.DTOs
{
    public class RegistroAuditoriaReadDto
    {
        public int Id { get; set; }
        public string Usuario { get; set; } = string.Empty;
        public string Cosa { get; set; } = string.Empty;
        public int CosaId { get; set; }
        public string Accion { get; set; } = string.Empty;
        public string ValorAnterior { get; set; } = string.Empty;
        public string ValorNuevo { get; set; } = string.Empty;
        public DateTime FechaRegistro { get; set; }
    }

    public class PaginaAuditoria
    {
        public List<RegistroAuditoriaReadDto> Items { get; set; } = new();
        public int Total { get; set; }
        public int Pagina { get; set; }
        public int Tamanio { get; set; }
        public int TotalPaginas { get; set; }
    }
}
