using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    public class AsignacionService : IAsignacionService
    {
        private readonly IReporteRepository _reporteRepository;
        private readonly IAsignacionRepository _asignacionRepository;

        public AsignacionService(
            IReporteRepository reporteRepository,
            IAsignacionRepository asignacionRepository)
        {
            _reporteRepository = reporteRepository;
            _asignacionRepository = asignacionRepository;
        }

        public async Task AsignarAsync(int reporteId, int usuarioActualId, AsignacionCreateDto dto)
        {
            if (reporteId < 1)
            {
                throw new ArgumentException("El ID del reporte no es válido.");
            }

            if (dto == null)
            {
                throw new ArgumentException("Los datos de la asignación son obligatorios.");
            }

            var empleadoIds = (dto.EmpleadoIds ?? new List<int>()).Distinct().ToList();
            if (empleadoIds.Count == 0)
            {
                throw new ArgumentException("Elegí al menos un empleado.");
            }

            if (!dto.LiderId.HasValue || !empleadoIds.Contains(dto.LiderId.Value))
            {
                throw new ArgumentException("Designá un líder entre los empleados elegidos.");
            }

            var recursoIds = (dto.RecursoIds ?? new List<int>()).Distinct().ToList();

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

            var usuarios = await _asignacionRepository.GetUsuariosPorIdsAsync(empleadoIds);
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
                ? await _asignacionRepository.GetRecursosPorIdsAsync(recursoIds)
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

            var ahora = DateTime.Now;

            // Actualizar empleados asignados (mantener activos los que continúan, desactivar los quitados, agregar nuevos)
            foreach (var asignacion in reporte.Empleados.Where(e => e.Activa))
            {
                if (!empleadoIds.Contains(asignacion.EmpleadoId))
                {
                    asignacion.Activa = false;
                    asignacion.FechaFin = ahora;
                }
                else
                {
                    asignacion.EsLider = asignacion.EmpleadoId == dto.LiderId.Value;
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
                        EsLider = empleadoId == dto.LiderId.Value,
                        FechaAsign = ahora,
                        Activa = true
                    });
                }
            }

            // Actualizar recursos asignados y liberar los que se quiten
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

            var lider = usuarios.First(u => u.Id == dto.LiderId.Value);
            var resumenRecursos = recursos.Count > 0 ? $" y {recursos.Count} recurso(s)" : string.Empty;

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = usuarioActualId,
                Tipo = "Asignación",
                EstadoAnterior = reporte.Estado,
                EstadoNuevo = reporte.Estado,
                Descripcion = $"Equipo asignado: {usuarios.Count} empleado(s) (líder: {lider.Nombre}){resumenRecursos}."
            });

            await _asignacionRepository.SaveChangesAsync();
        }
    }
}
