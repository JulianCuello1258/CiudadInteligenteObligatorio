using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    public class ObraService : IObraService
    {
        private readonly IObraRepository _repository;
        private readonly IReporteRepository _reporteRepository;
        private readonly IAuditoriaRepository _auditoriaRepository;

        public ObraService(
            IObraRepository repository,
            IReporteRepository reporteRepository,
            IAuditoriaRepository auditoriaRepository)
        {
            _repository = repository;
            _reporteRepository = reporteRepository;
            _auditoriaRepository = auditoriaRepository;
        }

        private static readonly List<string> Estados = new()
        {
            "Planificada", "En ejecución", "Finalizada"
        };

        private static ObraReadDto ToReadDto(Obra obra)
        {
            return new ObraReadDto
            {
                Id = obra.Id,
                Nombre = obra.Nombre,
                Ubicacion = obra.Ubicacion,
                FechaInicio = DateOnly.FromDateTime(obra.FechaInicio),
                FinEstimado = DateOnly.FromDateTime(obra.FinEstimado),
                Responsable = obra.Responsable,
                Estado = obra.Estado
            };
        }

        private static ReporteReadDto ToReporteReadDto(Reporte reporte, string obra)
        {
            return new ReporteReadDto
            {
                Id = reporte.Id,
                CategoriaId = reporte.CategoriaId,
                Categoria = reporte.Categoria?.Nombre ?? string.Empty,
                TipoProblemaId = reporte.TipoProblemaId,
                TipoProblema = reporte.TipoProblema?.Nombre ?? string.Empty,
                Descripcion = reporte.Descripcion,
                Direccion = reporte.Direccion,
                Latitud = reporte.Latitud,
                Longitud = reporte.Longitud,
                Razon = reporte.Razon,
                Prioridad = reporte.Prioridad,
                Estado = reporte.Estado,
                Reabierto = reporte.Reabierto,
                MotivoRechazo = reporte.MotivoRechazo,
                Autor = reporte.Autor?.Nombre ?? string.Empty,
                AutorId = reporte.AutorId,
                FechaRegistro = reporte.FechaRegistro,
                FechaSolucion = reporte.FechaSolucion,
                ResultadoEsperado = reporte.Resultado,
                ReportePrincipalId = reporte.ReportePrincipalId,
                ObraId = reporte.ObraId,
                Obra = obra,
                Recursos = reporte.Recursos
                    .Where(rec => rec.Activa)
                    .Select(rec => new RecursoAsignadoDto
                    {
                        RecursoId = rec.RecursoId,
                        Nombre = rec.Recurso?.Nombre ?? string.Empty,
                        Tipo = rec.Recurso?.Tipo ?? string.Empty
                    }).ToList(),
                Fotos = reporte.Fotos.Select(f => new FotoReadDto
                {
                    Id = f.Id,
                    Url = f.Url,
                    Verificada = f.Verificada,
                    UsuarioId = f.UsuarioId,
                    Autor = f.Usuario?.Nombre ?? string.Empty,
                    FechaRegistro = f.FechaRegistro,
                    Latitud = f.Latitud,
                    Longitud = f.Longitud
                }).ToList()
            };
        }

        private static Obra ToEntity(ObraCreateDto dto)
        {
            return new Obra
            {
                Nombre = dto.Nombre.Trim(),
                Ubicacion = dto.Ubicacion.Trim(),
                FechaInicio = dto.FechaInicio.ToDateTime(TimeOnly.MinValue),
                FinEstimado = dto.FinEstimado.ToDateTime(TimeOnly.MinValue),
                Responsable = dto.Responsable.Trim(),
                Estado = dto.Estado.Trim()
            };
        }

        public async Task<List<ObraReadDto>> GetAllAsync()
        {
            var obras = await _repository.GetAllAsync();

            return obras.Select(o => ToReadDto(o)).ToList();
        }

        public async Task<ObraReadDto> GetByIdAsync(int id)
        {
            ValidarId(id);

            var obra = await _repository.GetByIdConReportesAsync(id);

            if (obra == null)
            {
                throw new KeyNotFoundException($"No se encontró la obra con ID {id}.");
            }

            var dto = ToReadDto(obra);

            dto.Reportes = obra.Reportes
                .OrderByDescending(r => r.FechaRegistro)
                .Select(r => ToReporteReadDto(r, obra.Nombre))
                .ToList();

            return dto;
        }

        public async Task<ObraReadDto> CreateAsync(ObraCreateDto dto, int usuarioActualId)
        {
            if (dto == null)
            {
                throw new ArgumentException("Los datos de la obra son obligatorios.");
            }

            ValidarDatos(
                dto.Nombre,
                dto.Ubicacion,
                dto.Responsable,
                dto.Estado,
                dto.FechaInicio,
                dto.FinEstimado
            );

            var obra = ToEntity(dto);

            await _repository.AddAsync(obra);

            await _auditoriaRepository.AddAsync(new RegistroAuditoria
            {
                UsuarioId = usuarioActualId,
                Cosa = "Obra",
                CosaId = obra.Id,
                Accion = "Creación",
                ValorAnterior = string.Empty,
                ValorNuevo = $"{obra.Nombre} ({obra.Estado})"
            });

            return ToReadDto(obra);
        }

        public async Task UpdateAsync(int id, ObraUpdateDto dto, int usuarioActualId)
        {
            ValidarId(id);

            if (dto == null)
            {
                throw new ArgumentException("Los datos de la obra son obligatorios.");
            }

            ValidarDatos(
                dto.Nombre,
                dto.Ubicacion,
                dto.Responsable,
                dto.Estado,
                dto.FechaInicio,
                dto.FinEstimado
            );

            var obra = await _repository.GetByIdAsync(id);

            if (obra == null)
            {
                throw new KeyNotFoundException($"No se encontró la obra con ID {id}.");
            }

            var estadoAnterior = obra.Estado;
            var nuevoEstado = dto.Estado.Trim();

            obra.Nombre = dto.Nombre.Trim();
            obra.Ubicacion = dto.Ubicacion.Trim();
            obra.FechaInicio = dto.FechaInicio.ToDateTime(TimeOnly.MinValue);
            obra.FinEstimado = dto.FinEstimado.ToDateTime(TimeOnly.MinValue);
            obra.Responsable = dto.Responsable.Trim();
            obra.Estado = nuevoEstado;

            await _repository.UpdateAsync(obra);

            if (estadoAnterior != nuevoEstado)
            {
                await _auditoriaRepository.AddAsync(new RegistroAuditoria
                {
                    UsuarioId = usuarioActualId,
                    Cosa = "Obra",
                    CosaId = obra.Id,
                    Accion = "Cambio de estado",
                    ValorAnterior = estadoAnterior,
                    ValorNuevo = nuevoEstado
                });
            }
        }

        public async Task VincularReporteAsync(int obraId, int reporteId, int usuarioActualId)
        {
            ValidarId(obraId);

            if (reporteId < 1)
            {
                throw new ArgumentException("El ID del reporte no es válido.");
            }

            var obra = await _repository.GetByIdAsync(obraId);

            if (obra == null)
            {
                throw new KeyNotFoundException($"No se encontró la obra con ID {obraId}.");
            }

            var reporte = await _reporteRepository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}.");
            }

            if (reporte.Estado == "Rechazado")
            {
                throw new InvalidOperationException("No se puede vincular un reporte rechazado a una obra.");
            }

            if (reporte.ReportePrincipalId.HasValue)
            {
                throw new InvalidOperationException($"El reporte #{reporte.Id} es duplicado del #{reporte.ReportePrincipalId}: vincula el reporte principal.");
            }

            if (reporte.ObraId == obraId)
            {
                throw new InvalidOperationException($"El reporte #{reporte.Id} ya está vinculado a esta obra.");
            }

            reporte.ObraId = obraId;

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = usuarioActualId,
                Tipo = "Obra",
                EstadoAnterior = reporte.Estado,
                EstadoNuevo = reporte.Estado,
                Descripcion = $"Vinculado a la obra '{obra.Nombre}' (#{obra.Id})."
            });

            await _reporteRepository.UpdateAsync(reporte);

            await _auditoriaRepository.AddAsync(new RegistroAuditoria
            {
                UsuarioId = usuarioActualId,
                Cosa = "Obra",
                CosaId = obra.Id,
                Accion = "Vincular reporte",
                ValorAnterior = string.Empty,
                ValorNuevo = $"Reporte #{reporte.Id}"
            });
        }

        private static void ValidarId(int id)
        {
            if (id < 1)
            {
                throw new ArgumentException(
                    "El ID de la obra no es válido.");
            }
        }

        private static void ValidarDatos(
            string nombre,
            string ubicacion,
            string responsable,
            string estado,
            DateOnly fechaInicio,
            DateOnly finEstimado)
        {
            if (string.IsNullOrWhiteSpace(nombre) || nombre.Trim().Length > 100)
            {
                throw new ArgumentException("El nombre es obligatorio y debe tener máximo 100 caracteres.");
            }

            if (string.IsNullOrWhiteSpace(ubicacion) || ubicacion.Trim().Length > 200)
            {
                throw new ArgumentException("La ubicación es obligatoria y debe tener máximo 200 caracteres.");
            }

            if (string.IsNullOrWhiteSpace(responsable) || responsable.Trim().Length > 100)
            {
                throw new ArgumentException("El responsable es obligatorio y debe tener máximo 100 caracteres.");
            }

            if (string.IsNullOrWhiteSpace(estado) || !Estados.Contains(estado.Trim()))
            {
                throw new ArgumentException("El estado debe ser Planificada, En ejecución o Finalizada.");
            }

            if (finEstimado < fechaInicio)
            {
                throw new ArgumentException("El fin estimado no puede ser anterior a la fecha de inicio.");
            }
        }
    }
}
