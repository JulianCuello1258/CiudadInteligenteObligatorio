using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace Obligatorio.Api.Service
{
    public class AuthService : IAuthService
    {
        private readonly IUsuarioRepository _repository;
        private readonly IConfiguration _config;
        private readonly IPasswordHasher<Usuario> _passwordHasher;
        private readonly IEmailService _emailService;

        private const string CaracteresCodigo = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

        public AuthService(
            IUsuarioRepository repository,
            IConfiguration config,
            IPasswordHasher<Usuario> passwordHasher,
            IEmailService emailService)
        {
            _repository = repository;
            _config = config;
            _passwordHasher = passwordHasher;
            _emailService = emailService;
        }

        public async Task<LoginResponseDto?> LoginAsync(LoginRequestDto request)
        {
            ValidarDatos(request);

            var email = request.Email.Trim().ToLowerInvariant();

            var usuario = await _repository.GetByEmailAsync(email);

            if (usuario == null || !usuario.Activo)
            {
                throw new UnauthorizedAccessException("Correo o contraseña incorrectos.");
            }

            var resultado = _passwordHasher.VerifyHashedPassword(
                usuario,
                usuario.PasswordHash,
                request.Password
            );

            if (resultado == PasswordVerificationResult.Failed)
            {
                throw new UnauthorizedAccessException("Correo o contraseña incorrectos.");
            }

            if (usuario.Rol == "Administrador")
            {
                var anteriores = await _repository.GetCodigosSinUsarAsync(usuario.Id);

                foreach (var anterior in anteriores)
                {
                    anterior.Usado = true;
                }

                var codigo = GenerarCodigo();

                await _repository.AddCodigoAsync(new CodigoVerificacion
                {
                    UsuarioId = usuario.Id,
                    Codigo = codigo,
                    Usado = false,
                    FechaExpiracion = DateTime.UtcNow.AddMinutes(10)
                });

                await _emailService.EnviarCodigoVerificacionAsync(usuario.Email, usuario.Nombre, codigo);

                return new LoginResponseDto(
                    string.Empty,
                    default,
                    usuario.Nombre,
                    usuario.Rol,
                    true
                );
            }

            return GenerarToken(usuario);
        }

        public async Task<LoginResponseDto> VerificarCodigoAsync(VerificarCodigoDto request)
        {
            ValidarCodigo(request);

            var email = request.Email.Trim().ToLowerInvariant();
            var codigo = request.Codigo.Trim().ToUpperInvariant();

            var usuario = await _repository.GetByEmailAsync(email);

            if (usuario == null || !usuario.Activo || usuario.Rol != "Administrador")
            {
                throw new UnauthorizedAccessException("El código es incorrecto o ya venció.");
            }

            var registro = await _repository.GetCodigoActivoAsync(usuario.Id, codigo);

            if (registro == null)
            {
                throw new UnauthorizedAccessException("El código es incorrecto o ya venció.");
            }

            registro.Usado = true;

            await _repository.UpdateCodigoAsync(registro);

            return GenerarToken(usuario);
        }

        public async Task<RegisterResponseDto?> RegistrarAsync(RegisterRequestDto request)
        {
            ValidarDatos(request);

            var email = request.Email.Trim().ToLowerInvariant();

            var existente = await _repository.GetByEmailAsync(email);

            if (existente != null)
            {
                return null;
            }

            var usuario = new Usuario
            {
                Nombre = request.Nombre.Trim(),
                Email = email,
                Rol = "Ciudadano",
                Activo = true
            };

            usuario.PasswordHash = _passwordHasher.HashPassword(usuario, request.Password);

            await _repository.AddAsync(usuario);

            return new RegisterResponseDto
            {
                Id = usuario.Id,
                Nombre = usuario.Nombre,
                Email = usuario.Email
            };
        }

        private LoginResponseDto GenerarToken(Usuario usuario)
        {
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, usuario.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, usuario.Email),
                new Claim(ClaimTypes.Role, usuario.Rol),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var keyText = _config["Jwt_Key"];

            if (string.IsNullOrWhiteSpace(keyText))
            {
                throw new InvalidOperationException("No se configuró la clave JWT.");
            }

            var issuer = _config["Jwt_Issuer"];
            var audience = _config["Jwt_Audience"];

            if (string.IsNullOrWhiteSpace(issuer) || string.IsNullOrWhiteSpace(audience))
            {
                throw new InvalidOperationException("Falta configurar el emisor o la audiencia JWT.");
            }

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyText));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var expires = DateTime.UtcNow.AddMinutes(60);

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: expires,
                signingCredentials: credentials
            );

            var accessToken = new JwtSecurityTokenHandler().WriteToken(token);

            return new LoginResponseDto(
                accessToken,
                expires,
                usuario.Nombre,
                usuario.Rol,
                false
            );
        }

        private static string GenerarCodigo()
        {
            return RandomNumberGenerator.GetString(CaracteresCodigo, 6);
        }

        private static void ValidarCodigo(VerificarCodigoDto request)
        {
            if (request == null)
            {
                throw new ArgumentException("Los datos de verificación son obligatorios.");
            }

            if (string.IsNullOrWhiteSpace(request.Email))
            {
                throw new ArgumentException("El correo electrónico es obligatorio.");
            }

            if (string.IsNullOrWhiteSpace(request.Codigo))
            {
                throw new ArgumentException("El código es obligatorio.");
            }
        }

        private static void ValidarDatos(LoginRequestDto request)
        {
            if (request == null)
            {
                throw new ArgumentException("Los datos de inicio de sesión son obligatorios.");
            }

            if (string.IsNullOrWhiteSpace(request.Email))
            {
                throw new ArgumentException("El correo electrónico es obligatorio.");
            }

            if (string.IsNullOrWhiteSpace(request.Password))
            {
                throw new ArgumentException("La contraseña es obligatoria.");
            }
        }

        private static void ValidarDatos(RegisterRequestDto request)
        {
            if (request == null)
            {
                throw new ArgumentException("Los datos del registro son obligatorios.");
            }

            if (string.IsNullOrWhiteSpace(request.Nombre))
            {
                throw new ArgumentException("El nombre es obligatorio.");
            }

            if (request.Nombre.Trim().Length > 100)
            {
                throw new ArgumentException("El nombre no puede superar los 100 caracteres.");
            }

            if (string.IsNullOrWhiteSpace(request.Email))
            {
                throw new ArgumentException("El correo electrónico es obligatorio.");
            }

            if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 8)
            {
                throw new ArgumentException("La contraseña debe tener al menos 8 caracteres.");
            }
        }
    }
}