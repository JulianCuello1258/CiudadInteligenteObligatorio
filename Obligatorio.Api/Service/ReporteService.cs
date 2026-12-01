using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;
using Obligatorio.Api.Repository;

namespace Obligatorio.Api.Service
{
    public class ReporteService : IReporteService
    {
        private readonly IReporteRepository _repository;
        private readonly ICatalogoRepository _catRepository;

        public ReporteService(IReporteRepository repository, ICatalogoRepository catRepository)
        {
            _repository = repository;
            _catRepository = catRepository;
        }

        private static readonly List<string> Prioridades = new()
        {
            "Alta", "Media", "Baja"
        };
        private static readonly List<string> Estados = new()
        {
            "Reportado", "En Revision", "Asignado", "En Proceso", "Resuelto", "Rechazado"
        };


        private static ReporteReadDto ToReadDto(Reporte reporte)
        {
            return new ReporteReadDto
            {
                Id = reporte.Id,
                CategoriaId = reporte.CategoriaId,
                Categoria = reporte.Categoria?.Nombre ?? string.Empty,
                TipoProblema = reporte.TipoProblema?.Nombre ?? string.Empty,
                Descripcion = reporte.Descripcion,
                Barrio = reporte.Barrio?.Nombre ?? string.Empty,
                Latitud = reporte.Latitud,
                Longitud = reporte.Longitud,
                Razon = reporte.Razon,
                Prioridad = reporte.Prioridad,
                Estado = reporte.Estado,
                Reabierto = reporte.Reabierto,
                Direccion = reporte.Direccion,
                MotivoRechazo = reporte.MotivoRechazo,
                Autor = reporte.Autor?.Nombre ?? string.Empty,
                FechaRegistro = reporte.FechaRegistro,
                FechaSolucion = reporte.FechaSolucion,
                Fotos = reporte.Fotos.Select(f => f.Url).ToList(),
                Historial = reporte.Historial.OrderBy(h => h.FechaRegistro).Select(h => new HistorialReporteReadDto
                {
                    Tipo = h.Tipo,
                    EstadoAnterior = h.EstadoAnterior,
                    EstadoNuevo = h.EstadoNuevo,
                    Descripcion = h.Descripcion,
                    Usuario = h.Usuario?.Nombre ?? string.Empty,
                    FechaRegistro = h.FechaRegistro
                }).ToList()
            };
        }


        private static Reporte ToEntity(ReporteCreateDto dto)
        {
            return new Reporte
            {
                CategoriaId = dto.CategoriaId,
                TipoProblemaId = dto.TipoProblemaId,
                Descripcion = dto.Descripcion.Trim(),
                Direccion = dto.Direccion.Trim(),
                BarrioId = dto.BarrioId,
                Latitud = dto.Latitud,
                Longitud = dto.Longitud,
                Razon = dto.Razon.Trim(),
                AutorId = dto.AutorId,
                Estado = "Reportado"
            };
        }

        public async Task<PaginaResultado> BuscarAsync(int? categoriaId, int? barrioId, int? autorId, int pagina, int tamanio, string? estado, string? prioridad, DateTime? fechaDesde, DateTime? fechaHasta)
        {
            if (pagina < 1)
            {
                throw new ArgumentException("La página debe ser mayor o igual a 1.");
            }

            if (tamanio < 1 || tamanio > 50)
            {
                throw new ArgumentException("El tamaño debe ser entre 1 y 50");
            }

            if(!string.IsNullOrWhiteSpace(estado) && !Estados.Contains(estado.Trim()))
            {
                throw new ArgumentException("Estado no válido.");
            }

            if(!string.IsNullOrWhiteSpace(prioridad) && !Prioridades.Contains(prioridad.Trim()))
            {
                throw new ArgumentException("Prioridad no válida");
            }

            if (fechaDesde.HasValue && fechaHasta.HasValue && fechaDesde.Value > fechaHasta.Value)
            {
                throw new ArgumentException("Filtro no válido, la fecha inicial no debe ser mayor a la fecha final.");
            }
            
            return await _repository.BuscarAsync(
                categoriaId,
                barrioId,
                autorId,
                pagina,
                tamanio,
                estado?.Trim(),
                prioridad?.Trim(),
                fechaDesde,
                fechaHasta
            );
        }

     

        public async Task<ReporteReadDto> GetByIdAsync(int id)
        {
            ValidarId(id);

            var reporte = await _repository.GetByIdAsync(id);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {id}");
            }

            return ToReadDto(reporte);
        }

        public async Task<ReporteReadDto> CreateAsync(ReporteCreateDto dto)
        {
            if (dto == null)
            {
                throw new ArgumentException("Los datos del reporte son obligatorios.");
            }

            var tipo = await _catRepository.GetTipoProblemaByIdAsync(dto.TipoProblemaId);

            if (tipo == null)
            {
                throw new ArgumentException("El tipo de problema no existe.");
            }

            if (tipo.CategoriaId != dto.CategoriaId)
            {
                throw new ArgumentException("El tipo de problema no pertenece a la categoría elegida.");
            }

            var barrio = await _catRepository.GetBarrioByIdAsync(dto.BarrioId);

            if (barrio == null)
            {
                throw new ArgumentException("El barrio no existe.");
            }

            var reporte = ToEntity(dto);

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = dto.AutorId,
                Tipo = "Creación",
                EstadoAnterior = string.Empty,
                EstadoNuevo = "Reportado",
                Descripcion = "Reporte creado"
            });

            await _repository.AddAsync(reporte);

            var creado = await _repository.GetByIdAsync(reporte.Id);

            return ToReadDto(creado!);
        }

        private static void ValidarId(int id)
        {
            if (id < 1)
            {
                throw new ArgumentException("El ID del reporte no es válido.");
            }
        }
    }
}