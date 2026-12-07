namespace CiudadInteligenteObligatorio.DTOs
{
    // Un cambio importante registrado por la API (quién, qué, cuándo, valor anterior y nuevo)
    // Los nombres coinciden con el modelo RegistroAuditoria de la API (Cosa, CosaId...)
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

    // Lo que devuelve GET api/auditoria (paginado, igual que la búsqueda de reportes)
    public class PaginaAuditoria
    {
        public List<RegistroAuditoriaReadDto> Items { get; set; } = new();
        public int Total { get; set; }
        public int Pagina { get; set; }
        public int Tamanio { get; set; }
        public int TotalPaginas { get; set; }
    }
}
