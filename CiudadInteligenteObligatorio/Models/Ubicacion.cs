namespace CiudadInteligenteObligatorio.Models
{
    // Lo que devuelve el mapa cuando el usuario hace clic
    public class Ubicacion
    {
        public double Latitud { get; set; }
        public double Longitud { get; set; }
        public string Direccion { get; set; } = "";
    }
}
