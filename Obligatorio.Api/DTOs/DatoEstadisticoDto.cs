namespace Obligatorio.Api.DTOs
{
    public class DatoEstadisticoDto
    {
        public string Nombre { get; set; } = string.Empty;
        public int Cantidad { get; set; }
    }

    public class DatoPromedioDto
    {
        public string Nombre { get; set; } = string.Empty;
        public double Dias { get; set; }
    }
}
