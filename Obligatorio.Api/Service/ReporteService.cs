using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    public class ReporteService : IReporteService
    {
        private readonly IReporteRepository _repository;
        private readonly ICatalogoRepository _catRepository;
        private readonly IAuditoriaRepository _auditoriaRepository;

        public ReporteService(
            IReporteRepository repository,
            ICatalogoRepository catRepository,
            IAuditoriaRepository auditoriaRepository)
        {
            _repository = repository;
            _catRepository = catRepository;
            _auditoriaRepository = auditoriaRepository;
        }

        private static readonly List<string> Prioridades = new()
        {
            "Alta", "Media", "Baja"
        };

        // Estados del reporte: Reportado -> En proceso -> Solucionado, o Rechazado.
        // Verificar y asignar no cambian el estado: quedan en el historial.
        private static readonly List<string> Estados = new()
        {
            "Reportado", "En proceso", "Solucionado", "Rechazado"
        };

        private static readonly List<string> Ordenes = new()
        {
            "fecha", "estado", "categoria"
        };

        // Fotos: máximo 5 por reporte y 10 MB cada una (requerimientos no funcionales)
        public const int MaxFotosPorReporte = 5;
        public const long MaxTamanioFoto = 10 * 1024 * 1024;


        private static ReporteReadDto ToReadDto(Reporte reporte)
        {
            return new ReporteReadDto
            {
                Id = reporte.Id,
                CategoriaId = reporte.CategoriaId,
                Categoria = reporte.Categoria?.Nombre ?? string.Empty,
                TipoProblemaId = reporte.TipoProblemaId,
                TipoProblema = reporte.TipoProblema?.Nombre ?? string.Empty,
                Descripcion = reporte.Descripcion,
                Latitud = reporte.Latitud,
                Longitud = reporte.Longitud,
                Razon = reporte.Razon,
                Prioridad = reporte.Prioridad,
                Estado = reporte.Estado,
                Reabierto = reporte.Reabierto,
                Direccion = reporte.Direccion,
                MotivoRechazo = reporte.MotivoRechazo,
                Autor = reporte.Autor?.Nombre ?? string.Empty,
                AutorId = reporte.AutorId,
                FechaRegistro = reporte.FechaRegistro,
                FechaSolucion = reporte.FechaSolucion,
                ResultadoEsperado = reporte.Resultado,
                ReportePrincipalId = reporte.ReportePrincipalId,
                ObraId = reporte.ObraId,
                Obra = reporte.Obra?.Nombre,
                Empleados = reporte.Empleados
                    .Where(e => e.Activa)
                    .Select(e => new EmpleadoAsignadoDto
                    {
                        EmpleadoId = e.EmpleadoId,
                        Nombre = e.Empleado?.Nombre ?? string.Empty,
                        EsLider = e.EsLider
                    }).ToList(),
                Recursos = reporte.Recursos
                    .Where(rec => rec.Activa)
                    .Select(rec => new RecursoAsignadoDto
                    {
                        RecursoId = rec.RecursoId,
                        Nombre = rec.Recurso?.Nombre ?? string.Empty,
                        Tipo = rec.Recurso?.Tipo ?? string.Empty
                    }).ToList(),
                Avances = reporte.Avance
                    .OrderBy(a => a.FechaRegistro)
                    .Select(a => new AvanceReadDto
                    {
                        Id = a.Id,
                        Tipo = a.Tipo,
                        Descripcion = a.Descripcion,
                        Dificultades = a.Dificultades,
                        AbordajeDificultades = a.AbordajeDificultades,
                        RecursosUsados = a.RecursosUsados,
                        UsuarioId = a.UsuarioId,
                        Usuario = a.Usuario?.Nombre ?? string.Empty,
                        FechaRegistro = a.FechaRegistro,
                        Version = AvanceService.CalcularVersion(a, reporte.Avance),
                        ReemplazaAId = a.AvanceAnteriorId,
                        ReemplazadoPorId = reporte.Avance
                            .FirstOrDefault(x => x.AvanceAnteriorId == a.Id)?.Id,
                        Fotos = a.Fotos.OrderBy(f => f.FechaRegistro).Select(f => new FotoReadDto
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
                    }).ToList(),
                Fotos = reporte.Fotos.OrderBy(f => f.FechaRegistro).Select(f => new FotoReadDto
                {
                    Id = f.Id,
                    Url = f.Url,
                    Verificada = f.Verificada,
                    UsuarioId = f.UsuarioId,
                    Autor = f.Usuario?.Nombre ?? string.Empty,
                    FechaRegistro = f.FechaRegistro,
                    Latitud = f.Latitud,
                    Longitud = f.Longitud
                }).ToList(),
                Historial = reporte.Historial.OrderBy(h => h.FechaRegistro).Select(h => new HistorialReporteReadDto
                {
                    Tipo = h.Tipo,
                    EstadoAnterior = h.EstadoAnterior,
                    EstadoNuevo = h.EstadoNuevo,
                    Descripcion = h.Descripcion,
                    UsuarioId = h.UsuarioId,
                    Usuario = h.Usuario?.Nombre ?? string.Empty,
                    FechaRegistro = h.FechaRegistro
                }).ToList(),
                Respuestas = reporte.Historial
                    .Where(r => r.Tipo == "Respuesta")
                    .OrderBy(r => r.FechaRegistro)
                    .Select(r => new RespuestaReadDto
                    {
                        Id = r.Id,
                        Mensaje = r.Descripcion,
                        Usuario = r.Usuario?.Nombre ?? string.Empty,
                        FechaRegistro = r.FechaRegistro
                    }).ToList()
            };
        }


        private static Reporte ToEntity(ReporteCreateDto dto, int autorId)
        {
            return new Reporte
            {
                CategoriaId = dto.CategoriaId,
                TipoProblemaId = dto.TipoProblemaId,
                Descripcion = dto.Descripcion.Trim(),
                Direccion = dto.Direccion.Trim(),
                Latitud = dto.Latitud,
                Longitud = dto.Longitud,
                Razon = dto.Razon.Trim(),
                AutorId = autorId,
                Estado = "Reportado"
            };
        }

        // Los reportes públicos no muestran datos personales: el nombre del autor solo lo ve el administrador,
        // y su ID solo lo ven el administrador y el propio autor (para saber que el reporte es suyo)
        private static void OcultarDatosPersonales(ReporteReadDto reporte, int usuarioActualId, bool esAdministrador)
        {
            if (esAdministrador)
            {
                return;
            }

            var autorId = reporte.AutorId;
            var esAutor = autorId == usuarioActualId;

            reporte.Autor = string.Empty;

            foreach (var foto in reporte.Fotos.Where(f => f.UsuarioId == autorId))
            {
                foto.Autor = string.Empty;

                if (!esAutor)
                {
                    foto.UsuarioId = 0;
                }
            }

            foreach (var registro in reporte.Historial.Where(h => h.UsuarioId == autorId))
            {
                registro.Usuario = string.Empty;

                if (!esAutor)
                {
                    registro.UsuarioId = 0;
                }
            }

            if (!esAutor)
            {
                reporte.AutorId = 0;
            }
        }

        public async Task<PaginaResultado> BuscarAsync(int? categoriaId, int? autorId, int? empleadoId, int pagina, int tamanio, string? estado, string? prioridad, DateTime? fechaDesde, DateTime? fechaHasta, string? ordenarPor, bool descendente, int usuarioActualId, bool esAdministrador)
        {
            if (pagina < 1)
            {
                throw new ArgumentException("La página debe ser mayor o igual a 1.");
            }

            if (tamanio < 1 || tamanio > 200)
            {
                throw new ArgumentException("El tamaño debe ser entre 1 y 200");
            }

            if (empleadoId.HasValue)
            {
                if (empleadoId.Value < 1)
                {
                    throw new ArgumentException("El ID del empleado no es válido.");
                }

                if (!esAdministrador && empleadoId.Value != usuarioActualId)
                {
                    throw new UnauthorizedAccessException("Solo puedes consultar tus propias tareas.");
                }
            }

            // Filtrar por autor permitiría saber qué reportes hizo cada persona: solo para sus propios reportes o el administrador
            if (autorId.HasValue)
            {
                if (autorId.Value < 1)
                {
                    throw new ArgumentException("El ID del autor no es válido.");
                }

                if (!esAdministrador && autorId.Value != usuarioActualId)
                {
                    throw new UnauthorizedAccessException("Solo puedes consultar tus propios reportes.");
                }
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

            var orden = string.IsNullOrWhiteSpace(ordenarPor) ? "fecha" : ordenarPor.Trim().ToLowerInvariant();

            if (!Ordenes.Contains(orden))
            {
                throw new ArgumentException("Solo se puede ordenar por fecha, estado o categoría.");
            }

            var resultado = await _repository.BuscarAsync(
                categoriaId,
                autorId,
                empleadoId,
                pagina,
                tamanio,
                estado?.Trim(),
                prioridad?.Trim(),
                fechaDesde,
                fechaHasta,
                orden,
                descendente,
                usuarioActualId,
                esAdministrador
            );

            foreach (var reporte in resultado.Items)
            {
                OcultarDatosPersonales(reporte, usuarioActualId, esAdministrador);
            }

            return resultado;
        }



        public async Task<ReporteReadDto> GetByIdAsync(int id, int usuarioActualId, bool esAdministrador)
        {
            ValidarId(id);

            var reporte = await _repository.GetByIdAsync(id);

            // Un reporte rechazado solo es visible para su autor y para los administradores
            if (reporte == null
                || (reporte.Estado == "Rechazado" && !esAdministrador && reporte.AutorId != usuarioActualId))
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {id}");
            }

            var dto = ToReadDto(reporte);
            dto.Duplicados = await _repository.GetDuplicadosAsync(id);
            OcultarDatosPersonales(dto, usuarioActualId, esAdministrador);

            return dto;
        }

        public async Task<ReporteReadDto> CreateAsync(ReporteCreateDto dto, int autorId)
        {
            if (dto == null)
            {
                throw new ArgumentException("Los datos del reporte son obligatorios.");
            }

            if (autorId < 1)
            {
                throw new UnauthorizedAccessException("No se pudo identificar al usuario.");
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



            var reporte = ToEntity(dto, autorId);

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = autorId,
                Tipo = "Creación",
                EstadoAnterior = string.Empty,
                EstadoNuevo = "Reportado",
                Descripcion = "Reporte creado"
            });

            await _repository.AddAsync(reporte);

            var creado = await _repository.GetByIdAsync(reporte.Id);

            return ToReadDto(creado!);
        }

        // Antes de subir las fotos: el reporte existe, es del usuario y no supera las 5 fotos
        public async Task ValidarAltaFotosAsync(int reporteId, int usuarioActualId, bool esAdministrador, int cantidad)
        {
            ValidarId(reporteId);

            var reporte = await _repository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            if (reporte.AutorId != usuarioActualId && !esAdministrador)
            {
                throw new UnauthorizedAccessException("Solo el autor del reporte puede agregarle fotos.");
            }

            // Un reporte solucionado o rechazado no se puede editar
            if (reporte.Estado != "Reportado")
            {
                throw new InvalidOperationException("Solo se pueden agregar fotos a un reporte en estado Reportado.");
            }

            if (cantidad < 1)
            {
                throw new ArgumentException("Debe seleccionar al menos una foto.");
            }

            var existentes = await _repository.ContarFotosAsync(reporteId);

            if (existentes + cantidad > MaxFotosPorReporte)
            {
                throw new ArgumentException($"Un reporte puede tener hasta {MaxFotosPorReporte} fotos (ya tiene {existentes}).");
            }
        }

        // Las fotos quedan "sin verificar", con autor, fecha y la ubicación del reporte
        public async Task AgregarFotosAsync(int reporteId, int usuarioActualId, List<(string Url, string Key)> fotos)
        {
            var reporte = await _repository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            var nuevas = fotos.Select(f => new Foto
            {
                ReporteId = reporteId,
                UsuarioId = usuarioActualId,
                Url = f.Url,
                Key = f.Key,
                Latitud = reporte.Latitud,
                Longitud = reporte.Longitud,
                Verificada = false
            }).ToList();

            await _repository.AddFotosAsync(nuevas);
        }

        public async Task VerificarFotoAsync(int reporteId, int fotoId)
        {
            ValidarId(reporteId);

            if (fotoId < 1)
            {
                throw new ArgumentException("El ID de la foto no es válido.");
            }

            var reporte = await _repository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            var foto = reporte.Fotos.FirstOrDefault(f => f.Id == fotoId);

            if (foto == null)
            {
                throw new KeyNotFoundException($"No se encontró la foto con ID {fotoId} en el reporte {reporteId}");
            }

            if (reporte.Estado != "Reportado")
            {
                throw new InvalidOperationException("Solo se pueden verificar fotos de un reporte en estado Reportado.");
            }

            foto.Verificada = true;

            await _repository.UpdateAsync(reporte);
        }

        public async Task VerificarAsync(int reporteId, int usuarioActualId, VerificacionDto dto)
        {
            ValidarId(reporteId);

            if (dto == null)
            {
                throw new ArgumentException("Los datos de la verificación son obligatorios.");
            }

            if (string.IsNullOrWhiteSpace(dto.Prioridad) || !Prioridades.Contains(dto.Prioridad.Trim()))
            {
                throw new ArgumentException("La prioridad debe ser Alta, Media o Baja.");
            }

            var reporte = await _repository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            if (reporte.Estado != "Reportado")
            {
                throw new InvalidOperationException("Solo se puede verificar un reporte en estado Reportado.");
            }

            if (reporte.ReportePrincipalId.HasValue)
            {
                throw new InvalidOperationException("Un reporte duplicado no se verifica: se atiende el reporte principal.");
            }

            if (reporte.Fotos.Any(f => !f.Verificada))
            {
                throw new ArgumentException("Antes de verificar el reporte hay que verificar todas sus fotos.");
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

            var prioridadAnterior = reporte.Prioridad;

            reporte.CategoriaId = dto.CategoriaId;
            reporte.TipoProblemaId = dto.TipoProblemaId;
            reporte.Prioridad = dto.Prioridad.Trim();

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = usuarioActualId,
                Tipo = "Verificación",
                EstadoAnterior = reporte.Estado,
                EstadoNuevo = reporte.Estado,
                Descripcion = string.IsNullOrEmpty(prioridadAnterior)
                    ? $"Reporte verificado. Tipo: {tipo.Nombre}. Prioridad: {reporte.Prioridad}"
                    : $"Verificación corregida. Tipo: {tipo.Nombre}. Prioridad: {prioridadAnterior} -> {reporte.Prioridad}"
            });

            await _repository.UpdateAsync(reporte);

            await AuditarAsync(usuarioActualId, reporte.Id, "Verificación", prioridadAnterior, reporte.Prioridad);
        }

        public async Task ResponderAsync(int reporteId, int usuarioActualId, RespuestaCreateDto dto)
        {
            ValidarId(reporteId);

            if (dto == null || string.IsNullOrWhiteSpace(dto.Mensaje))
            {
                throw new ArgumentException("La respuesta no puede estar vacía.");
            }

            var mensaje = dto.Mensaje.Trim();

            if (mensaje.Length < 3 || mensaje.Length > 1000)
            {
                throw new ArgumentException("La respuesta debe tener entre 3 y 1000 caracteres.");
            }

            var reporte = await _repository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = usuarioActualId,
                Tipo = "Respuesta",
                EstadoAnterior = reporte.Estado,
                EstadoNuevo = reporte.Estado,
                Descripcion = mensaje
            });

            await _repository.UpdateAsync(reporte);
        }

        public async Task CambiarEstadoAsync(int reporteId, int usuarioActualId, bool esAdministrador, CambioEstadoDto dto)
        {
            ValidarId(reporteId);

            if (dto == null)
            {
                throw new ArgumentException("Los datos del cambio de estado son obligatorios.");
            }

            var estado = dto.Estado?.Trim() ?? string.Empty;

            if (!Estados.Contains(estado))
            {
                throw new ArgumentException("Estado no válido.");
            }

            var reporte = await _repository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            if (reporte.Estado == estado)
            {
                throw new InvalidOperationException($"El reporte ya está en estado {estado}.");
            }

            if (estado == "Rechazado")
            {
                if (!esAdministrador)
                {
                    throw new UnauthorizedAccessException("Solo un administrador puede rechazar un reporte.");
                }

                if (reporte.Estado != "Reportado")
                {
                    throw new InvalidOperationException("Solo se puede rechazar un reporte en estado Reportado.");
                }

                if (reporte.ReportePrincipalId.HasValue)
                {
                    throw new InvalidOperationException("Un reporte duplicado no se rechaza: ya está vinculado a su reporte principal.");
                }

                if (string.IsNullOrWhiteSpace(dto.Motivo))
                {
                    throw new ArgumentException("Para rechazar un reporte hay que indicar el motivo.");
                }

                if (dto.Motivo.Trim().Length > 1000)
                {
                    throw new ArgumentException("El motivo debe tener máximo 1000 caracteres.");
                }

                reporte.MotivoRechazo = dto.Motivo.Trim();

                LiberarRecursos(reporte, DateTime.Now);
            }
            else if (estado == "En proceso")
            {
                if (reporte.Estado != "Reportado")
                {
                    throw new InvalidOperationException("Solo un reporte en estado Reportado puede pasar a En proceso.");
                }

                if (!await _repository.TieneEmpleadosAsync(reporteId))
                {
                    throw new InvalidOperationException("El reporte no puede pasar a En proceso sin al menos un empleado asignado.");
                }

                if (!esAdministrador && !await _repository.EmpleadoAsignadoAsync(reporteId, usuarioActualId))
                {
                    throw new UnauthorizedAccessException("Solo puede iniciar el trabajo un empleado asignado al reporte.");
                }
            }
            else
            {
                throw new InvalidOperationException($"No se puede pasar a {estado} desde esta acción.");
            }

            var estadoAnterior = reporte.Estado;
            reporte.Estado = estado;

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = usuarioActualId,
                Tipo = "Cambio de estado",
                EstadoAnterior = estadoAnterior,
                EstadoNuevo = estado,
                Descripcion = estado == "Rechazado"
                    ? $"Motivo: {reporte.MotivoRechazo}"
                    : "Trabajo iniciado"
            });

            await _repository.UpdateAsync(reporte);

            await AuditarAsync(usuarioActualId, reporte.Id, "Cambio de estado", estadoAnterior, estado);
        }

        public async Task DuplicadoAsync(int reporteId, int usuarioActualId, DuplicadoDto dto)
        {
            ValidarId(reporteId);

            if (dto == null)
            {
                throw new ArgumentException("Los datos del duplicado son obligatorios.");
            }

            ValidarId(dto.ReportePrincipalId);

            if (dto.ReportePrincipalId == reporteId)
            {
                throw new ArgumentException("Un reporte no puede ser duplicado de sí mismo.");
            }

            var reporte = await _repository.GetByIdAsync(reporteId);

            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            if (reporte.Estado != "Reportado")
            {
                throw new InvalidOperationException("Solo se puede marcar como duplicado un reporte en estado Reportado.");
            }

            if (reporte.ReportePrincipalId.HasValue)
            {
                throw new InvalidOperationException($"El reporte ya está vinculado al reporte #{reporte.ReportePrincipalId}.");
            }

            var duplicadosDelReporte = await _repository.GetDuplicadosAsync(reporteId);

            if (duplicadosDelReporte.Count > 0)
            {
                throw new InvalidOperationException("Este reporte es principal de otros reportes y no puede marcarse como duplicado.");
            }

            var principal = await _repository.GetByIdAsync(dto.ReportePrincipalId);

            if (principal == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte principal con ID {dto.ReportePrincipalId}");
            }

            if (principal.Estado == "Rechazado")
            {
                throw new InvalidOperationException("No se puede vincular a un reporte rechazado.");
            }

            if (principal.ReportePrincipalId.HasValue)
            {
                throw new InvalidOperationException($"El reporte #{principal.Id} es duplicado del #{principal.ReportePrincipalId}: vincúlalo a ese.");
            }

            var estadoAnterior = reporte.Estado;

            reporte.ReportePrincipalId = principal.Id;

            LiberarRecursos(reporte, DateTime.Now);

            // Si el principal ya está solucionado, el duplicado queda solucionado con él
            if (principal.Estado == "Solucionado")
            {
                reporte.Estado = "Solucionado";
                reporte.FechaSolucion = principal.FechaSolucion;
                reporte.Resultado = principal.Resultado;
            }

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = usuarioActualId,
                Tipo = "Duplicado",
                EstadoAnterior = estadoAnterior,
                EstadoNuevo = reporte.Estado,
                Descripcion = $"Vinculado al reporte principal #{principal.Id}"
            });

            await _repository.UpdateAsync(reporte);

            await AuditarAsync(usuarioActualId, reporte.Id, "Duplicado", string.Empty, $"Reporte principal #{principal.Id}");
        }

        public async Task ValidarSolucionAsync(int reporteId, int usuarioActualId, bool esAdministrador, bool? resultadoEsperado, string? comentario, int cantidad)
        {
            ValidarId(reporteId);

            if (!resultadoEsperado.HasValue)
            {
                throw new ArgumentException("Indica si el resultado fue el esperado.");
            }

            var textoComentario = comentario?.Trim() ?? string.Empty;
            if (textoComentario.Length > 1000)
            {
                throw new ArgumentException("El comentario debe tener máximo 1000 caracteres.");
            }

            if (!resultadoEsperado.Value && string.IsNullOrWhiteSpace(textoComentario))
            {
                throw new ArgumentException("Si el resultado no fue el esperado, cuenta qué faltó en el comentario.");
            }

            var reporte = await _repository.GetByIdAsync(reporteId);
            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            if (reporte.Estado != "En proceso")
            {
                throw new InvalidOperationException("Solo se puede marcar como solucionado un reporte En proceso.");
            }

            if (!esAdministrador && !await _repository.EsLiderAsync(reporteId, usuarioActualId))
            {
                throw new UnauthorizedAccessException("Solo el líder asignado o un administrador puede marcar el reporte como solucionado.");
            }

            // Las fotos del resultado no tienen límite de cantidad y no cuentan para las 5 del ciudadano
            if (cantidad < 1)
            {
                throw new ArgumentException("Debe seleccionar al menos una foto del resultado.");
            }
        }

        public async Task MarcarSolucionadoAsync(int reporteId, int usuarioActualId, bool resultadoEsperado, string? comentario, List<(string Url, string Key)> fotos)
        {
            var reporte = await _repository.GetByIdAsync(reporteId);
            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            var ahora = DateTime.Now;
            reporte.Estado = "Solucionado";
            reporte.FechaSolucion = ahora;
            reporte.Resultado = resultadoEsperado;

            foreach (var foto in fotos)
            {
                reporte.Fotos.Add(new Foto
                {
                    ReporteId = reporteId,
                    UsuarioId = usuarioActualId,
                    Url = foto.Url,
                    Key = foto.Key,
                    Latitud = reporte.Latitud,
                    Longitud = reporte.Longitud,
                    Verificada = false
                });
            }

            LiberarRecursos(reporte, ahora);

            var textoComentario = comentario?.Trim() ?? string.Empty;
            var descripcionHistorial = resultadoEsperado
                ? "Resultado esperado."
                : "No fue el resultado esperado.";
            if (!string.IsNullOrEmpty(textoComentario))
            {
                descripcionHistorial += $" {textoComentario}";
            }

            reporte.Historial.Add(new HistorialReporte
            {
                UsuarioId = usuarioActualId,
                Tipo = "Solución",
                EstadoAnterior = "En proceso",
                EstadoNuevo = "Solucionado",
                Descripcion = descripcionHistorial
            });

            // Los duplicados se solucionan junto al reporte principal
            var duplicados = await _repository.GetReportesDuplicadosAsync(reporteId);
            var solucionados = new List<(int Id, string EstadoAnterior)>();

            foreach (var duplicado in duplicados.Where(d => d.Estado != "Solucionado" && d.Estado != "Rechazado"))
            {
                var estadoDuplicado = duplicado.Estado;
                solucionados.Add((duplicado.Id, estadoDuplicado));

                duplicado.Estado = "Solucionado";
                duplicado.FechaSolucion = ahora;
                duplicado.Resultado = resultadoEsperado;

                LiberarRecursos(duplicado, ahora);

                duplicado.Historial.Add(new HistorialReporte
                {
                    UsuarioId = usuarioActualId,
                    Tipo = "Solución",
                    EstadoAnterior = estadoDuplicado,
                    EstadoNuevo = "Solucionado",
                    Descripcion = $"Solucionado junto al reporte principal #{reporteId}."
                });
            }

            await _repository.UpdateAsync(reporte);

            await AuditarAsync(usuarioActualId, reporteId, "Cambio de estado", "En proceso", "Solucionado");

            foreach (var duplicado in solucionados)
            {
                await AuditarAsync(usuarioActualId, duplicado.Id, "Cambio de estado", duplicado.EstadoAnterior, "Solucionado");
            }
        }

        public async Task ConfirmarSolucionAsync(int reporteId, int usuarioActualId, bool esAdministrador, ConfirmacionSolucionDto dto)
        {
            ValidarId(reporteId);

            if (dto == null)
            {
                throw new ArgumentException("Los datos de confirmación son obligatorios.");
            }

            var reporte = await _repository.GetByIdAsync(reporteId);
            if (reporte == null)
            {
                throw new KeyNotFoundException($"No se encontró el reporte con ID {reporteId}");
            }

            if (!esAdministrador && reporte.AutorId != usuarioActualId)
            {
                throw new UnauthorizedAccessException("Solo el autor del reporte o un administrador puede confirmar o reabrir la solución.");
            }

            if (reporte.Estado != "Solucionado")
            {
                throw new InvalidOperationException("Solo se puede confirmar o reabrir un reporte en estado Solucionado.");
            }

            if (dto.Solucionado)
            {
                reporte.Historial.Add(new HistorialReporte
                {
                    UsuarioId = usuarioActualId,
                    Tipo = "Confirmación",
                    EstadoAnterior = "Solucionado",
                    EstadoNuevo = "Solucionado",
                    Descripcion = "Solución confirmada."
                });
            }
            else
            {
                if (reporte.ReportePrincipalId.HasValue)
                {
                    throw new InvalidOperationException($"Este reporte es duplicado del #{reporte.ReportePrincipalId}: se reabre desde el reporte principal.");
                }

                var motivo = dto.Motivo?.Trim() ?? string.Empty;
                if (string.IsNullOrWhiteSpace(motivo))
                {
                    throw new ArgumentException("Indica el motivo para reabrir el reporte.");
                }

                if (motivo.Length > 500)
                {
                    throw new ArgumentException("El motivo debe tener máximo 500 caracteres.");
                }

                reporte.Estado = "En proceso";
                reporte.Reabierto = true;
                reporte.FechaSolucion = null;
                reporte.Resultado = null;

                reporte.Historial.Add(new HistorialReporte
                {
                    UsuarioId = usuarioActualId,
                    Tipo = "Reapertura",
                    EstadoAnterior = "Solucionado",
                    EstadoNuevo = "En proceso",
                    Descripcion = $"Motivo: {motivo}"
                });
            }

            await _repository.UpdateAsync(reporte);

            if (dto.Solucionado)
            {
                await AuditarAsync(usuarioActualId, reporte.Id, "Confirmación", "Solucionado", "Solucionado");
            }
            else
            {
                await AuditarAsync(usuarioActualId, reporte.Id, "Reapertura", "Solucionado", "En proceso");
            }
        }

        // Los recursos asignados vuelven a quedar disponibles
        private static void LiberarRecursos(Reporte reporte, DateTime fecha)
        {
            foreach (var asignacion in reporte.Recursos.Where(r => r.Activa))
            {
                asignacion.Activa = false;
                asignacion.FechaFin = fecha;

                if (asignacion.Recurso != null && asignacion.Recurso.Estado == "En uso")
                {
                    asignacion.Recurso.Estado = "Disponible";
                }
            }
        }

        private async Task AuditarAsync(int usuarioActualId, int reporteId, string accion, string valorAnterior, string valorNuevo)
        {
            await _auditoriaRepository.AddAsync(new RegistroAuditoria
            {
                UsuarioId = usuarioActualId,
                Cosa = "Reporte",
                CosaId = reporteId,
                Accion = accion,
                ValorAnterior = valorAnterior,
                ValorNuevo = valorNuevo
            });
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
