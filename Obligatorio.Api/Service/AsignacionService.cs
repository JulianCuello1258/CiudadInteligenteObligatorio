using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    public class AsignacionService : IAsignacionService
    {
        private readonly IReporteRepository _reporteRepository;
        private readonly IAsignacionRepository _repository;
        private readonly IAuditoriaRepository _auditoriaRepository;

        public AsignacionService(
            IReporteRepository reporteRepository,
            IAsignacionRepository repository,
            IAuditoriaRepository auditoriaRepository)
        {
            _reporteRepository = reporteRepository;
            _repository = repository;
            _auditoriaRepository = auditoriaRepository;
        }

        public async Task AsignarAsync(int reporteId, int usuarioActualId, AsignacionCreateDto dto)
        {
            ValidarId(reporteId);

            if (dto == null)
            {
                throw new ArgumentException("Los datos de la asignación son obligatorios.");
            }

            var empleadoIds = (dto.EmpleadoIds ?? new List<int>()).Distinct().ToList();
            var recursoIds = (dto.RecursoIds ?? new List<int>()).Distinct().ToList();

            ValidarDatos(empleadoIds, dto.LiderId);

            var reporte = await _reporteRepository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            if (reporte.ReportePrincipalId.HasValue)
            {
                throw new InvalidOperationException("Un reporte duplicado no se asigna: se atiende el reporte principal.");
            }

            if (string.IsNullOrWhiteSpace(reporte.Prioridad))
            {
                throw new InvalidOperationException("Solo se pueden asignar empleados a reportes verificados.");
            }

            if (reporte.Estado != "Reportado" && reporte.Estado != "En proceso")
            {
                throw new InvalidOperationException("Solo se pueden asignar empleados a reportes en estado Reportado o En proceso.");
            }

            var usuarios = await _repository.GetUsuariosPorIdsAsync(empleadoIds);

            if (usuarios.Count != empleadoIds.Count)
            {
                throw new KeyNotFoundException("Uno o más empleados seleccionados no existen.");
            }

            foreach (var usuario in usuarios)
            {
                if (usuario.Rol != "Empleado")
                {
                    throw new ArgumentException($"El usuario '{usuario.Nombre}' no tiene rol Empleado.");
                }

                if (!usuario.Activo)
                {
                    throw new InvalidOperationException($"El empleado '{usuario.Nombre}' está inactivo.");
                }
            }

            var recursos = recursoIds.Count > 0
                ? await _repository.GetRecursosPorIdsAsync(recursoIds)
                : new List<Recurso>();

            if (recursos.Count != recursoIds.Count)
            {
                throw new KeyNotFoundException("Uno o más recursos seleccionados no existen.");
            }

            var recursosYaDelReporte = reporte.Recursos
                .Where(r => r.Activa)
                .Select(r => r.RecursoId)
                .ToHashSet();

            foreach (var recurso in recursos)
            {
                if (recurso.Estado != "Disponible" && !recursosYaDelReporte.Contains(recurso.Id))
                {
                    throw new InvalidOperationException($"El recurso '{recurso.Nombre}' no está disponible (estado: {recurso.Estado}).");
                }
            }

            var liderId = dto.LiderId!.Value;
            var ahora = DateTime.Now;

            // Los empleados que siguen se mantienen, los quitados se desactivan y los nuevos se agregan
            foreach (var asignacion in reporte.Empleados.Where(e => e.Activa))
            {
                if (!empleadoIds.Contains(asignacion.EmpleadoId))
                {
                    asignacion.Activa = false;
                    asignacion.FechaFin = ahora;
                }
                else
                {
                    asignacion.EsLider = asignacion.EmpleadoId == liderId;
                }
            }

            var empleadosYaActivos = reporte.Empleados
                .Where(e => e.Activa)
                .Select(e => e.EmpleadoId)
                .ToHashSet();

            foreach (var empleadoId in empleadoIds)
            {
                if (!empleadosYaActivos.Contains(empleadoId))
                {
                    reporte.Empleados.Add(new AsignacionEmpleado
                    {
                        ReporteId = reporteId,
                        EmpleadoId = empleadoId,
                        EsLider = empleadoId == liderId,
                        FechaAsign = ahora,
                        Activa = true
                    });
                }
            }

            // Los recursos quitados vuelven a quedar disponibles
            foreach (var asignacionRecurso in reporte.Recursos.Where(r => r.Activa))
            {
                if (!recursoIds.Contains(asignacionRecurso.RecursoId))
                {
                    asignacionRecurso.Activa = false;
                    asignacionRecurso.FechaFin = ahora;

                    if (asignacionRecurso.Recurso != null && asignacionRecurso.Recurso.Estado == "En uso")
                    {
                        asignacionRecurso.Recurso.Estado = "Disponible";
                    }
                }
            }

            foreach (var recurso in recursos)
            {
                if (!recursosYaDelReporte.Contains(recurso.Id))
                {
                    reporte.Recursos.Add(new AsignacionRecurso
                    {
                        ReporteId = reporteId,
                        RecursoId = recurso.Id,
                        FechaAsign = ahora,
                        Activa = true
                    });

                    recurso.Estado = "En uso";
                }
            }

            var lider = usuarios.First(u => u.Id == liderId);
            var resumenRecursos = recursos.Count > 0 ? $" y {recursos.Count} recurso(s)" : string.Empty;

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = usuarioActualId,
                Tipo = "Asignación",
                EstadoAnterior = reporte.Estado,
                EstadoNuevo = reporte.Estado,
                Descripcion = $"Equipo asignado: {usuarios.Count} empleado(s) (líder: {lider.Nombre}){resumenRecursos}."
            });

            await _reporteRepository.UpdateAsync(reporte);

            await _auditoriaRepository.AddAsync(new RegistroAuditoria
            {
                UsuarioId = usuarioActualId,
                Cosa = "Reporte",
                CosaId = reporte.Id,
                Accion = "Asignación",
                ValorAnterior = string.Empty,
                ValorNuevo = $"{usuarios.Count} empleado(s) (líder: {lider.Nombre}){resumenRecursos}"
            });
        }

        private static void ValidarId(int id)
        {
            if (id < 1)
            {
                throw new ArgumentException(
                    "El ID del reporte no es válido.");
            }
        }

        private static void ValidarDatos(List<int> empleadoIds, int? liderId)
        {
            if (empleadoIds.Count == 0)
            {
                throw new ArgumentException("Elige al menos un empleado.");
            }

            if (!liderId.HasValue || !empleadoIds.Contains(liderId.Value))
            {
                throw new ArgumentException("Designa un líder entre los empleados elegidos.");
            }
        }
    }
}
