using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    public class RecursoService : IRecursoService
    {
        private readonly IRecursoRepository _repository;
        private readonly IAuditoriaRepository _auditoriaRepository;

        public RecursoService(
            IRecursoRepository repository,
            IAuditoriaRepository auditoriaRepository)
        {
            _repository = repository;
            _auditoriaRepository = auditoriaRepository;
        }

        private static readonly List<string> Tipos = new()
        {
            "Vehículo", "Herramienta", "Maquinaria", "Equipamiento", "Material"
        };

        private static readonly List<string> Estados = new()
        {
            "Disponible", "En uso", "En mantenimiento", "Inactivo"
        };

        private static RecursoReadDto ToReadDto(Recurso recurso)
        {
            return new RecursoReadDto
            {
                Id = recurso.Id,
                Nombre = recurso.Nombre,
                Tipo = recurso.Tipo,
                Estado = recurso.Estado,
                Descripcion = recurso.Descripcion
            };
        }

        private static Recurso ToEntity(RecursoCreateDto dto)
        {
            return new Recurso
            {
                Nombre = dto.Nombre.Trim(),
                Tipo = dto.Tipo.Trim(),
                Estado = dto.Estado.Trim(),
                Descripcion = dto.Descripcion?.Trim() ?? string.Empty
            };
        }

        public async Task<List<RecursoReadDto>> GetAllAsync(string? estado)
        {
            if (!string.IsNullOrWhiteSpace(estado) && !Estados.Contains(estado.Trim()))
            {
                throw new ArgumentException("Estado inválido.");
            }

            return await _repository.GetAllAsync(estado?.Trim());
        }

        public async Task<RecursoReadDto> GetByIdAsync(int id)
        {
            ValidarId(id);

            var recurso = await _repository.GetByIdAsync(id);

            if (recurso == null)
            {
                throw new KeyNotFoundException($"Recurso con ID {id} no encontrado.");
            }

            var dto = ToReadDto(recurso);

            var asignacion = await _repository.GetAsignacionActivaAsync(id);
            dto.ReporteId = asignacion?.ReporteId;

            return dto;
        }

        public async Task<RecursoReadDto> CreateAsync(RecursoCreateDto dto, int usuarioActualId)
        {
            if (dto == null)
            {
                throw new ArgumentException("Los datos del recurso son inválidos.");
            }

            ValidarDatos(dto.Nombre, dto.Tipo, dto.Estado);

            if (dto.Estado.Trim() == "En uso")
            {
                throw new ArgumentException("No se puede crear un recurso en estado 'En uso'.");
            }

            var recurso = ToEntity(dto);

            await _repository.AddAsync(recurso);

            await _auditoriaRepository.AddAsync(new RegistroAuditoria
            {
                UsuarioId = usuarioActualId,
                Cosa = "Recurso",
                CosaId = recurso.Id,
                Accion = "Creación",
                ValorAnterior = string.Empty,
                ValorNuevo = $"{recurso.Nombre} ({recurso.Estado})"
            });

            return ToReadDto(recurso);
        }

        public async Task UpdateAsync(int id, RecursoUpdateDto dto, int usuarioActualId)
        {
            ValidarId(id);

            if (dto == null)
            {
                throw new ArgumentException("Los datos del recurso son inválidos.");
            }

            ValidarDatos(dto.Nombre, dto.Tipo, dto.Estado);

            var recurso = await _repository.GetByIdAsync(id);

            if (recurso == null)
            {
                throw new KeyNotFoundException($"Recurso con ID {id} no encontrado.");
            }

            var estadoAnterior = recurso.Estado;
            var nuevoEstado = dto.Estado.Trim();

            // "En uso" lo pone la asignación a un reporte, no se elige a mano
            if (recurso.Estado != "En uso" && nuevoEstado == "En uso")
            {
                throw new InvalidOperationException("No es posible cambiar el estado a 'En uso', al asignar al reporte se cambia automáticamente a 'En uso'.");
            }

            // Un recurso en uso no se libera hasta que termine el reporte.
            // Si se rompió pasa a "En mantenimiento" y si se perdió a "Inactivo"; en los dos casos deja de estar asignado al reporte.
            if (recurso.Estado == "En uso" && nuevoEstado != "En uso")
            {
                if (nuevoEstado != "En mantenimiento" && nuevoEstado != "Inactivo")
                {
                    throw new InvalidOperationException("No es posible cambiar el estado de un recurso hasta que se termine el reporte. Si se rompió, pásalo a 'En mantenimiento'; si se perdió, a 'Inactivo'.");
                }

                var asignacion = await _repository.GetAsignacionActivaAsync(id);

                if (asignacion != null)
                {
                    asignacion.Activa = false;
                    asignacion.FechaFin = DateTime.Now;
                }
            }

            recurso.Nombre = dto.Nombre.Trim();
            recurso.Tipo = dto.Tipo.Trim();
            recurso.Estado = nuevoEstado;
            recurso.Descripcion = dto.Descripcion?.Trim() ?? string.Empty;

            await _repository.UpdateAsync(recurso);

            if (estadoAnterior != nuevoEstado)
            {
                await _auditoriaRepository.AddAsync(new RegistroAuditoria
                {
                    UsuarioId = usuarioActualId,
                    Cosa = "Recurso",
                    CosaId = recurso.Id,
                    Accion = "Cambio de estado",
                    ValorAnterior = estadoAnterior,
                    ValorNuevo = nuevoEstado
                });
            }
        }

        private static void ValidarId(int id)
        {
            if (id < 1)
            {
                throw new ArgumentException(
                    "El ID del recurso no es válido.");
            }
        }

        private static void ValidarDatos(string nombre, string tipo, string estado)
        {
            if (string.IsNullOrWhiteSpace(nombre))
            {
                throw new ArgumentException("El nombre del recurso no puede estar vacío.");
            }

            if (string.IsNullOrWhiteSpace(tipo) || !Tipos.Contains(tipo.Trim()))
            {
                throw new ArgumentException($"Tipo de recurso inválido. Los tipos válidos son: {string.Join(", ", Tipos)}");
            }

            if (string.IsNullOrWhiteSpace(estado) || !Estados.Contains(estado.Trim()))
            {
                throw new ArgumentException($"Estado de recurso inválido. Los estados válidos son: {string.Join(", ", Estados)}");
            }
        }
    }
}
