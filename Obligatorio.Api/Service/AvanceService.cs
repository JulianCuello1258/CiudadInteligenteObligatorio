using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    public class AvanceService : IAvanceService
    {
        private readonly IReporteRepository _reporteRepository;
        private readonly IAvanceRepository _avanceRepository;
        private readonly UploadthingService _uploadService;

        public AvanceService(
            IReporteRepository reporteRepository,
            IAvanceRepository avanceRepository,
            UploadthingService uploadService)
        {
            _reporteRepository = reporteRepository;
            _avanceRepository = avanceRepository;
            _uploadService = uploadService;
        }

        public async Task<AvanceReadDto> AgregarAsync(int reporteId, int usuarioActualId, AvanceCreateDto dto, List<IFormFile>? fotos)
        {
            if (reporteId < 1)
            {
                throw new ArgumentException("El ID del reporte no es válido.");
            }

            if (usuarioActualId < 1)
            {
                throw new UnauthorizedAccessException("No se pudo identificar al usuario.");
            }

            if (dto == null)
            {
                throw new ArgumentException("Los datos del avance son obligatorios.");
            }

            var tipo = dto.Tipo?.Trim() ?? string.Empty;
            if (tipo != "Avance" && tipo != "Informe")
            {
                throw new ArgumentException("El tipo debe ser Avance o Informe.");
            }

            var descripcion = dto.Descripcion?.Trim() ?? string.Empty;
            if (descripcion.Length < 5 || descripcion.Length > 2000)
            {
                throw new ArgumentException("La descripción debe tener entre 5 y 2000 caracteres.");
            }

            var dificultades = dto.Dificultades?.Trim() ?? string.Empty;
            var abordaje = dto.AbordajeDificultades?.Trim() ?? string.Empty;
            var recursosUsados = dto.RecursosUsados?.Trim() ?? string.Empty;

            if (dificultades.Length > 2000 || abordaje.Length > 2000)
            {
                throw new ArgumentException("Las dificultades y su abordaje admiten máximo 2000 caracteres.");
            }

            if (!string.IsNullOrEmpty(dificultades) && string.IsNullOrEmpty(abordaje))
            {
                throw new ArgumentException("Explicá cómo se abordaron (o se van a abordar) las dificultades.");
            }

            if (recursosUsados.Length > 1000)
            {
                throw new ArgumentException("Los recursos utilizados admiten máximo 1000 caracteres.");
            }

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

            int version = 1;
            if (dto.ReemplazaAId.HasValue)
            {
                if (tipo != "Informe")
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

                version = CalcularVersion(anterior, reporte.Avance) + 1;
            }

            UploadthingService.ValidarFotos(
                fotos,
                obligatorias: tipo == "Informe",
                mensajeFaltante: "Adjuntá al menos una foto del trabajo realizado."
            );

            var subidas = await _uploadService.SubirVariasAsync(fotos);

            var avance = new Avance
            {
                ReporteId = reporteId,
                UsuarioId = usuarioActualId,
                Tipo = tipo,
                Descripcion = descripcion,
                Dificultades = dificultades,
                AbordajeDificultades = abordaje,
                RecursosUsados = recursosUsados,
                AvanceAnteriorId = dto.ReemplazaAId,
                Fotos = subidas.Select(s => new Foto
                {
                    UsuarioId = usuarioActualId,
                    Url = s.Url,
                    Key = s.Key,
                    Latitud = reporte.Latitud,
                    Longitud = reporte.Longitud,
                    Verificada = false
                }).ToList()
            };

            var resumen = descripcion.Length > 140 ? descripcion[..140] + "..." : descripcion;
            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = usuarioActualId,
                Tipo = tipo == "Informe" ? "Informe de jornada" : "Avance",
                EstadoAnterior = reporte.Estado,
                EstadoNuevo = reporte.Estado,
                Descripcion = dto.ReemplazaAId.HasValue
                    ? $"Versión {version} del informe: {resumen}"
                    : resumen
            });

            await _avanceRepository.AddAsync(avance);

            var autor = reporte.Empleados.FirstOrDefault(e => e.EmpleadoId == usuarioActualId)?.Empleado?.Nombre ?? string.Empty;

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
                    Autor = autor,
                    FechaRegistro = f.FechaRegistro,
                    Latitud = f.Latitud,
                    Longitud = f.Longitud
                }).ToList()
            };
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
    }
}
