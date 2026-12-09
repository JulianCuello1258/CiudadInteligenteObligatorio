using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;

namespace Obligatorio.Api.Service
{
    public class AuditoriaService : IAuditoriaService
    {
        private readonly IAuditoriaRepository _repository;

        private static readonly List<string> Entidades = new()
        {
            "Reporte", "Usuario", "Obra", "Recurso"
        };

        public AuditoriaService(IAuditoriaRepository repository)
        {
            _repository = repository;
        }

        public async Task<PaginaAuditoria> BuscarAsync(int pagina, int tamanio, string? cosa, int? cosaId)
        {
            if (pagina < 1)
            {
                throw new ArgumentException("La página debe ser mayor o igual a 1.");
            }

            if (tamanio < 1 || tamanio > 100)
            {
                throw new ArgumentException("El tamaño debe ser entre 1 y 100.");
            }

            var entidad = cosa?.Trim();
            if (!string.IsNullOrWhiteSpace(entidad) && !Entidades.Contains(entidad))
            {
                throw new ArgumentException("Entidad no válida. Debe ser Reporte, Usuario, Obra o Recurso.");
            }

            if (cosaId.HasValue && cosaId.Value < 1)
            {
                throw new ArgumentException("El ID de la entidad no es válido.");
            }

            return await _repository.BuscarAsync(pagina, tamanio, entidad, cosaId);
        }
    }
}
