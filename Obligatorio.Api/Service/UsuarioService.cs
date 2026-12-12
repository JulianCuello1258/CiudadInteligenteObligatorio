using Microsoft.AspNetCore.Identity;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    public class UsuarioService : IUsuarioService
    {
        private readonly IUsuarioRepository _repository;
        private readonly IPasswordHasher<Usuario> _passwordHasher;
        private readonly IAuditoriaRepository _auditoriaRepository;

        public UsuarioService(
            IUsuarioRepository repository,
            IPasswordHasher<Usuario> passwordHasher,
            IAuditoriaRepository auditoriaRepository)
        {
            _repository = repository;
            _passwordHasher = passwordHasher;
            _auditoriaRepository = auditoriaRepository;
        }

        private static readonly List<string> Roles = new()
        {
            "Ciudadano", "Empleado", "Administrador"
        };

        // Creacion empleados y administradores
        private static readonly List<string> RolesCreables = new()
        {
            "Empleado", "Administrador"
        };


        private static UsuarioReadDto ToReadDto(Usuario usuario)
        {
            return new UsuarioReadDto
            {
                Id = usuario.Id,
                Nombre = usuario.Nombre,
                Email = usuario.Email,
                Rol = usuario.Rol,
                Area = usuario.Area,
                Cargo = usuario.Cargo,
                Activo = usuario.Activo,
                FechaRegistro = usuario.FechaRegistro
            };
        }


        private static Usuario ToEntity(UsuarioCreateDto dto)
        {
            return new Usuario
            {
                Nombre = dto.Nombre.Trim(),
                Email = dto.Email.Trim().ToLowerInvariant(),
                Rol = dto.Rol.Trim(),
                Area = dto.Area?.Trim() ?? string.Empty,
                Cargo = dto.Cargo?.Trim() ?? string.Empty,
                Activo = true
            };
        }

        public async Task<List<UsuarioReadDto>> GetAllAsync(string? rol)
        {
            if (!string.IsNullOrWhiteSpace(rol) && !Roles.Contains(rol.Trim()))
            {
                throw new ArgumentException("El rol debe ser Ciudadano, Empleado o Administrador.");
            }

            var usuarios = await _repository.GetAllAsync(rol?.Trim());

            return usuarios.Select(u => ToReadDto(u)).ToList();
        }

        public async Task<UsuarioReadDto> GetByIdAsync(int id)
        {
            ValidarId(id);

            var usuario = await _repository.GetByIdAsync(id);

            if (usuario == null)
            {
                throw new KeyNotFoundException(
                    $"No se encontró el usuario con ID {id}");
            }

            return ToReadDto(usuario);
        }



        public async Task<UsuarioReadDto> CreateAsync(UsuarioCreateDto dto, int usuarioActualId)
        {
            if (dto == null)
            {
                throw new ArgumentException(
                    "Los datos del usuario son obligatorios.");
            }

            ValidarDatos(dto.Nombre, dto.Rol);

            if (string.IsNullOrWhiteSpace(dto.Email))
            {
                throw new ArgumentException(
                    "El correo electrónico es obligatorio.");
            }

            if (string.IsNullOrWhiteSpace(dto.Password) || dto.Password.Length < 8)
            {
                throw new ArgumentException(
                    "La contraseña debe tener al menos 8 caracteres.");
            }

            if (!RolesCreables.Contains(dto.Rol.Trim()))
            {
                throw new ArgumentException(
                    "Solo se pueden crear empleados o administradores.");
            }

            var email = dto.Email.Trim().ToLowerInvariant();

            var repetido = await _repository.EmailExisteAsync(email);

            if (repetido)
            {
                throw new InvalidOperationException(
                    $"Ya existe un usuario con el correo {email}");
            }

            var usuario = ToEntity(dto);

            usuario.PasswordHash = _passwordHasher.HashPassword(
                usuario,
                dto.Password
            );

            await _repository.AddAsync(usuario);

            await _auditoriaRepository.AddAsync(new RegistroAuditoria
            {
                UsuarioId = usuarioActualId,
                Cosa = "Usuario",
                CosaId = usuario.Id,
                Accion = "Creación",
                ValorAnterior = string.Empty,
                ValorNuevo = $"{usuario.Nombre} ({usuario.Rol})"
            });

            return ToReadDto(usuario);
        }



        public async Task UpdateAsync(int id, UsuarioUpdateDto dto, int usuarioActualId)
        {
            ValidarId(id);

            if (dto == null)
            {
                throw new ArgumentException(
                    "Los datos del usuario son obligatorios.");
            }

            ValidarDatos(dto.Nombre, dto.Rol);

            var usuario = await _repository.GetByIdAsync(id);

            if (usuario == null)
            {
                throw new KeyNotFoundException(
                    $"No se encontró el usuario con ID {id}");
            }

            // No se puede desactivar, empleado líder de un reporte en curso
            if (usuario.Activo && !dto.Activo)
            {
                var esLider = await _repository.LiderReporteAsync(id);

                if (esLider)
                {
                    throw new InvalidOperationException(
                        "No se puede desactivar a un empleado que es líder de un reporte en curso. Intenta cambiar de líder.");
                }
            }

            // Un empleado con reportes en curso no puede dejar de ser empleado: primero hay que reasignar sus tareas
            if (usuario.Rol == "Empleado" && dto.Rol.Trim() != "Empleado")
            {
                var tieneTareas = await _repository.AsignadoReporteEnCursoAsync(id);

                if (tieneTareas)
                {
                    throw new InvalidOperationException(
                        "No se puede cambiar el rol de un empleado asignado a reportes en curso. Primero quítalo de esas asignaciones.");
                }
            }

            var rolAnterior = usuario.Rol;
            var activoAnterior = usuario.Activo;

            usuario.Nombre = dto.Nombre.Trim();
            usuario.Rol = dto.Rol.Trim();
            usuario.Area = dto.Area?.Trim() ?? string.Empty;
            usuario.Cargo = dto.Cargo?.Trim() ?? string.Empty;
            usuario.Activo = dto.Activo;

            await _repository.UpdateAsync(usuario);

            if (rolAnterior != usuario.Rol)
            {
                await _auditoriaRepository.AddAsync(new RegistroAuditoria
                {
                    UsuarioId = usuarioActualId,
                    Cosa = "Usuario",
                    CosaId = usuario.Id,
                    Accion = "Cambio de rol",
                    ValorAnterior = rolAnterior,
                    ValorNuevo = usuario.Rol
                });
            }

            if (activoAnterior != usuario.Activo)
            {
                await _auditoriaRepository.AddAsync(new RegistroAuditoria
                {
                    UsuarioId = usuarioActualId,
                    Cosa = "Usuario",
                    CosaId = usuario.Id,
                    Accion = usuario.Activo ? "Activación" : "Desactivación",
                    ValorAnterior = activoAnterior ? "Activo" : "Inactivo",
                    ValorNuevo = usuario.Activo ? "Activo" : "Inactivo"
                });
            }
        }



        private static void ValidarId(int id)
        {
            if (id < 1)
            {
                throw new ArgumentException(
                    "El ID del usuario no es válido.");
            }
        }

        private static void ValidarDatos(
            string nombre,
            string rol)
        {
            if (string.IsNullOrWhiteSpace(nombre))
            {
                throw new ArgumentException(
                    "El nombre del usuario no puede estar vacío.");
            }

            if (string.IsNullOrWhiteSpace(rol) || !Roles.Contains(rol.Trim()))
            {
                throw new ArgumentException(
                    "El rol debe ser Ciudadano, Empleado o Administrador.");
            }
        }
    }
}