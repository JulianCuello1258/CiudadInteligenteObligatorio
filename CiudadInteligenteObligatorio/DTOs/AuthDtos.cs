using System.ComponentModel.DataAnnotations;

namespace CiudadInteligenteObligatorio.DTOs
{
    // Formulario de login -> POST api/auth/login
    public class LoginModel
    {
        [Required(ErrorMessage = "El correo es obligatorio")]
        [EmailAddress(ErrorMessage = "Correo no válido")]
        public string Email { get; set; } = "";

        [Required(ErrorMessage = "La contraseña es obligatoria")]
        public string Password { get; set; } = "";
    }

    // Formulario de registro -> POST api/auth/register
    public class RegistroModel
    {
        [Required(ErrorMessage = "El nombre es obligatorio")]
        public string Nombre { get; set; } = "";

        [Required(ErrorMessage = "El correo es obligatorio")]
        [EmailAddress(ErrorMessage = "Correo no válido")]
        public string Email { get; set; } = "";

        [Required(ErrorMessage = "La contraseña es obligatoria")]
        [MinLength(8, ErrorMessage = "La contraseña debe tener al menos 8 caracteres")]
        public string Password { get; set; } = "";

        [Compare(nameof(Password), ErrorMessage = "Las contraseñas no coinciden")]
        public string ConfirmarPassword { get; set; } = "";
    }

    // Respuesta del login (token JWT + datos básicos del usuario).
    // Si el usuario es Administrador, el primer paso NO trae token: viene RequiereCodigo = true
    // y la API manda un código de un solo uso al correo. El token llega al verificar el código.
    public class LoginRespuesta
    {
        public bool RequiereCodigo { get; set; }
        public string AccessToken { get; set; } = "";
        public DateTime ExpiresAtUtc { get; set; }
        public string Nombre { get; set; } = "";
        public string Rol { get; set; } = "";
    }

    // Segundo paso del login del administrador -> POST api/auth/verificar (devuelve LoginRespuesta con el token)
    public class VerificarCodigoModel
    {
        [Required(ErrorMessage = "El correo es obligatorio")]
        [EmailAddress(ErrorMessage = "Correo no válido")]
        public string Email { get; set; } = "";

        [Required(ErrorMessage = "El código es obligatorio")]
        [StringLength(6, MinimumLength = 6, ErrorMessage = "El código tiene 6 caracteres")]
        public string Codigo { get; set; } = "";
    }
}
