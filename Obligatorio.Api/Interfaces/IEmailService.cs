namespace Obligatorio.Api.Interfaces
{
    public interface IEmailService
    {
        Task EnviarCodigoVerificacionAsync(string emailDestino, string nombre, string codigo);
    }
}
