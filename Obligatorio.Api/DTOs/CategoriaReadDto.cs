namespace Obligatorio.Api.DTOs
{
    public class CategoriaReadDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public List<CatalogoReadDto> Tipos { get; set; } = new();
    }
}
