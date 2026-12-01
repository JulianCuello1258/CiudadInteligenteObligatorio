namespace CiudadInteligenteObligatorio.DTOs
{
    public class PaginaResultado
    {
        public List<ReporteReadDto> Items { get; set; } = new();
        public int Total { get; set; }
        public int Pagina { get; set; }
        public int Tamanio { get; set; }
        public int TotalPaginas { get; set; }
    }
}
