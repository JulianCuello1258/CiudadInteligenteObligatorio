using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    public class AvanceService : IAvanceService
    {
        private readonly IReporteRepository _reporteRepository;
        private readonly IAvanceRepository _repository;

        public AvanceService(
            IReporteRepository reporteRepository,
            IAvanceRepository repository)
        {
            _reporteRepository = reporteRepository;
            _repository = repository;
        }

        private static readonly List<string> Tipos = new()
        {
            "Avance", "Informe"
        };

        private static AvanceReadDto ToReadDto(Avance avance, string autor, int version)
        {
            return new AvanceReadDto
            {
                Id = avance.Id,
                Tipo = avance.Tipo,
                Descripcion = avance.Descripcion,
                Dificultades = avance.Dificultades,
                AbordajeDificultades = avance.AbordajeDificultades,
                RecursosUsados = avance.RecursosUsados,
                UsuarioId = avance.UsuarioId,
                Usuario = autor,
                FechaRegistro = avance.FechaRegistro,
                Version = version,
                ReemplazaAId = avance.AvanceAnteriorId,
                ReemplazadoPorId = null,
                Fotos = avance.Fotos.Select(f => new FotoReadDto
                {
                    Id = f.Id,
                    Url = f.Url,
                    Verificada = f.Verificada,
                    UsuarioId = f.UsuarioId,
                    Autor = autor,
                    FechaRegistro = f.FechaRegistro,
                    Latitud = f.Latitud,
                    Longitud = f.Longitud
                }).ToList()
            };
        }

        private static Avance ToEntity(AvanceCreateDto dto, Reporte reporte, int usuarioActualId, List<(string Url, string Key)> fotos)
        {
            return new Avance
            {
                ReporteId = reporte.Id,
                UsuarioId = usuarioActualId,
                Tipo = dto.Tipo.Trim(),
                Descripcion = dto.Descripcion.Trim(),
                Dificultades = dto.Dificultades?.Trim() ?? string.Empty,
                AbordajeDificultades = dto.AbordajeDificultades?.Trim() ?? string.Empty,
                RecursosUsados = dto.RecursosUsados?.Trim() ?? string.Empty,
                AvanceAnteriorId = dto.ReemplazaAId,
                Fotos = fotos.Select(f => new Foto
                {
                    UsuarioId = usuarioActualId,
                    Url = f.Url,
                    Key = f.Key,
                    Latitud = reporte.Latitud,
                    Longitud = reporte.Longitud,
                    Verificada = false
                }).ToList()
            };
        }

        public async Task ValidarAvanceAsync(int reporteId, int usuarioActualId, AvanceCreateDto dto, int cantidad)
        {
            ValidarId(reporteId);

            if (dto == null)
            {
                throw new ArgumentException("Los datos del avance son obligatorios.");
            }

            ValidarDatos(
                dto.Tipo,
                dto.Descripcion,
                dto.Dificultades,
                dto.AbordajeDificultades,
                dto.RecursosUsados
            );

            var reporte = await _reporteRepository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            if (reporte.Estado != "Reportado" && reporte.Estado != "En proceso")
            {
                throw new InvalidOperationException($"El reporte está {reporte.Estado.ToLower()}: ya no se pueden registrar avances ni informes.");
            }

            if (!reporte.Empleados.Any(e => e.EmpleadoId == usuarioActualId && e.Activa))
            {
                throw new UnauthorizedAccessException("Solo los empleados asignados a este reporte pueden registrar avances o informes.");
            }

            if (dto.ReemplazaAId.HasValue)
            {
                if (dto.Tipo.Trim() != "Informe")
                {
                    throw new ArgumentException("Solo los informes de jornada admiten corrección de versión.");
                }

                var anterior = reporte.Avance.FirstOrDefault(a => a.Id == dto.ReemplazaAId.Value && a.Tipo == "Informe");

                if (anterior == null)
                {
                    throw new KeyNotFoundException($"No se encontró el informe anterior con ID {dto.ReemplazaAId.Value}.");
                }

                if (anterior.UsuarioId != usuarioActualId)
                {
                    throw new UnauthorizedAccessException("Solo el autor del informe puede cargar una versión corregida.");
                }

                if (reporte.Avance.Any(a => a.AvanceAnteriorId == anterior.Id))
                {
                    throw new InvalidOperationException("Ese informe ya fue corregido por una versión posterior.");
                }
            }

            // Los avances e informes no tienen límite de cantidad de fotos
            if (dto.Tipo.Trim() == "Informe" && cantidad < 1)
            {
                throw new ArgumentException("Debe seleccionar al menos una foto del trabajo realizado.");
            }
        }

        public async Task<AvanceReadDto> AgregarAsync(int reporteId, int usuarioActualId, AvanceCreateDto dto, List<(string Url, string Key)> fotos)
        {
            var reporte = await _reporteRepository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            var version = 1;

            if (dto.ReemplazaAId.HasValue)
            {
                var anterior = reporte.Avance.First(a => a.Id == dto.ReemplazaAId.Value);
                version = CalcularVersion(anterior, reporte.Avance) + 1;
            }

            var avance = ToEntity(dto, reporte, usuarioActualId, fotos);

            var resumen = avance.Descripcion.Length > 140 ? avance.Descripcion[..140] + "..." : avance.Descripcion;

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = usuarioActualId,
                Tipo = avance.Tipo == "Informe" ? "Informe de jornada" : "Avance",
                EstadoAnterior = reporte.Estado,
                EstadoNuevo = reporte.Estado,
                Descripcion = dto.ReemplazaAId.HasValue
                    ? $"Versión {version} del informe: {resumen}"
                    : resumen
            });

            await _repository.AddAsync(avance);

            var autor = reporte.Empleados.FirstOrDefault(e => e.EmpleadoId == usuarioActualId)?.Empleado?.Nombre ?? string.Empty;

            return ToReadDto(avance, autor, version);
        }

        public static int CalcularVersion(Avance avance, IEnumerable<Avance> todos)
        {
            var porId = todos.ToDictionary(a => a.Id);
            var version = 1;
            var actual = avance;
            var visitados = new HashSet<int> { avance.Id };

            while (actual.AvanceAnteriorId.HasValue
                   && porId.TryGetValue(actual.AvanceAnteriorId.Value, out var anterior)
                   && visitados.Add(anterior.Id))
            {
                version++;
                actual = anterior;
            }

            return version;
        }

        private static void ValidarId(int id)
        {
            if (id < 1)
            {
                throw new ArgumentException(
                    "El ID del reporte no es válido.");
            }
        }

        private static void ValidarDatos(
            string tipo,
            string descripcion,
            string? dificultades,
            string? abordajeDificultades,
            string? recursosUsados)
        {
            if (string.IsNullOrWhiteSpace(tipo) || !Tipos.Contains(tipo.Trim()))
            {
                throw new ArgumentException("El tipo debe ser Avance o Informe.");
            }

            if (string.IsNullOrWhiteSpace(descripcion) || descripcion.Trim().Length < 5 || descripcion.Trim().Length > 2000)
            {
                throw new ArgumentException("La descripción debe tener entre 5 y 2000 caracteres.");
            }

            if ((dificultades?.Trim().Length ?? 0) > 2000 || (abordajeDificultades?.Trim().Length ?? 0) > 2000)
            {
                throw new ArgumentException("Las dificultades y su abordaje admiten máximo 2000 caracteres.");
            }

            if (!string.IsNullOrWhiteSpace(dificultades) && string.IsNullOrWhiteSpace(abordajeDificultades))
            {
                throw new ArgumentException("Explica cómo se abordaron (o se van a abordar) las dificultades.");
            }

            if ((recursosUsados?.Trim().Length ?? 0) > 1000)
            {
                throw new ArgumentException("Los recursos utilizados admiten máximo 1000 caracteres.");
            }
        }
    }
}
