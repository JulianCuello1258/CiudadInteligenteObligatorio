using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    public class ObraService : IObraService
    {
        private readonly IObraRepository _repository;
        private readonly IReporteRepository _reporteRepository;

        public ObraService(IObraRepository repository, IReporteRepository reporteRepository)
        {
            _repository = repository;
            _reporteRepository = reporteRepository;
        }

        private static readonly List<string> Estados = new()
        {
            "Planificada", "En ejecución", "Finalizada"
        };

        private static ObraReadDto ToReadDto(Obra obra, bool incluirReportes)
        {
            var dto = new ObraReadDto
            {
                Id = obra.Id,
                Nombre = obra.Nombre,
                Ubicacion = obra.Ubicacion,
                FechaInicio = obra.FechaInicio,
                FinEstimado = obra.FinEstimado,
                Responsable = obra.Responsable,
                Estado = obra.Estado
            };

            if (incluirReportes)
            {
                dto.Reportes = obra.Reportes
                    .OrderByDescending(r => r.FechaRegistro)
                    .Select(r => new ReporteReadDto
                    {
                        Id = r.Id,
                        CategoriaId = r.CategoriaId,
                        Categoria = r.Categoria?.Nombre ?? string.Empty,
                        TipoProblemaId = r.TipoProblemaId,
                        TipoProblema = r.TipoProblema?.Nombre ?? string.Empty,
                        Descripcion = r.Descripcion,
                        Direccion = r.Direccion,
                        Latitud = r.Latitud,
                        Longitud = r.Longitud,
                        Razon = r.Razon,
                        Prioridad = r.Prioridad,
                        Estado = r.Estado,
                        Reabierto = r.Reabierto,
                        MotivoRechazo = r.MotivoRechazo,
                        Autor = r.Autor?.Nombre ?? string.Empty,
                        AutorId = r.AutorId,
                        FechaRegistro = r.FechaRegistro,
                        FechaSolucion = r.FechaSolucion,
                        ResultadoEsperado = r.Resultado,
                        ReportePrincipalId = r.ReportePrincipalId,
                        ObraId = r.ObraId,
                        Obra = obra.Nombre,
                        Recursos = r.Recursos
                            .Where(rec => rec.Activa)
                            .Select(rec => new RecursoAsignadoDto
                            {
                                RecursoId = rec.RecursoId,
                                Nombre = rec.Recurso?.Nombre ?? string.Empty,
                                Tipo = rec.Recurso?.Tipo ?? string.Empty
                            }).ToList(),
                        Fotos = r.Fotos.Select(f => new FotoReadDto
                        {
                            Id = f.Id,
                            Url = f.Url,
                            Verificada = f.Verificada,
                            Autor = f.Usuario?.Nombre ?? string.Empty,
                            FechaRegistro = f.FechaRegistro,
                            Latitud = f.Latitud,
                            Longitud = f.Longitud
                        }).ToList()
                    }).ToList();
            }

            return dto;
        }

        public async Task<List<ObraReadDto>> GetAllAsync()
        {
            var obras = await _repository.GetAllAsync();
            return obras.Select(o => ToReadDto(o, incluirReportes: false)).ToList();
        }

        public async Task<ObraReadDto> GetByIdAsync(int id)
        {
            ValidarId(id, "El ID de la obra no es válido.");

            var obra = await _repository.GetByIdConReportesAsync(id);
            if (obra == null)
            {
                throw new KeyNotFoundException($"No se encontró la obra con ID {id}.");
            }

            return ToReadDto(obra, incluirReportes: true);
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

            var obra = new Obra
            {
                Nombre = dto.Nombre.Trim(),
                Ubicacion = dto.Ubicacion.Trim(),
                FechaInicio = dto.FechaInicio,
                FinEstimado = dto.FinEstimado,
                Responsable = dto.Responsable.Trim(),
                Estado = dto.Estado.Trim()
            };

            await _repository.AddAsync(obra);

            if (usuarioActualId > 0)
            {
                await _repository.AddAuditoriaAsync(new RegistroAuditoria
                {
                    UsuarioId = usuarioActualId,
                    Cosa = "Obra",
                    CosaId = obra.Id,
                    Accion = "Creación",
                    ValorAnterior = string.Empty,
                    ValorNuevo = $"{obra.Nombre} ({obra.Estado})"
                });
            }

            return ToReadDto(obra, incluirReportes: false);
        }

        public async Task UpdateAsync(int id, ObraUpdateDto dto, int usuarioActualId)
        {
            ValidarId(id, "El ID de la obra no es válido.");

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
            obra.FechaInicio = dto.FechaInicio;
            obra.FinEstimado = dto.FinEstimado;
            obra.Responsable = dto.Responsable.Trim();
            obra.Estado = nuevoEstado;

            await _repository.SaveChangesAsync();

            if (usuarioActualId > 0 && estadoAnterior != nuevoEstado)
            {
                await _repository.AddAuditoriaAsync(new RegistroAuditoria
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
            ValidarId(obraId, "El ID de la obra no es válido.");
            ValidarId(reporteId, "El ID del reporte no es válido.");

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
                throw new InvalidOperationException($"El reporte #{reporte.Id} es duplicado del #{reporte.ReportePrincipalId}: vinculá el reporte principal.");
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

            await _repository.SaveChangesAsync();

            if (usuarioActualId > 0)
            {
                await _repository.AddAuditoriaAsync(new RegistroAuditoria
                {
                    UsuarioId = usuarioActualId,
                    Cosa = "Obra",
                    CosaId = obra.Id,
                    Accion = "Vincular reporte",
                    ValorAnterior = string.Empty,
                    ValorNuevo = $"Reporte #{reporte.Id}"
                });
            }
        }

        private static void ValidarId(int id, string mensaje)
        {
            if (id < 1)
            {
                throw new ArgumentException(mensaje);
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
