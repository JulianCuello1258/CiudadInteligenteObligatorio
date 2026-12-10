using System.ComponentModel.DataAnnotations;

namespace CiudadInteligenteObligatorio.DTOs
{
    // Lo que devuelve GET api/usuarios y GET api/usuarios/{id} (nunca trae la contraseña)
    public class UsuarioReadDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Rol { get; set; } = string.Empty;
        public string Area { get; set; } = string.Empty;
        public string Cargo { get; set; } = string.Empty;
        public bool Activo { get; set; }
        public DateTime FechaRegistro { get; set; }
    }

    // Se manda en POST api/usuarios (el administrador crea empleados u otros administradores).
    // Los ciudadanos no se crean aquí: se registran solos.
    public class UsuarioCreateDto
    {
        [Required(ErrorMessage = "El nombre es obligatorio")]
        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string Nombre { get; set; } = "";

        [Required(ErrorMessage = "El correo es obligatorio")]
        [EmailAddress(ErrorMessage = "El correo no es válido")]
        public string Email { get; set; } = "";

        [Required(ErrorMessage = "La contraseña es obligatoria")]
        [MinLength(8, ErrorMessage = "La contraseña debe tener al menos 8 caracteres")]
        public string Password { get; set; } = "";

        [Required(ErrorMessage = "El rol es obligatorio")]
        [RegularExpression("^(Empleado|Administrador)$", ErrorMessage = "Solo se crean empleados o administradores")]
        public string Rol { get; set; } = "Empleado";

        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string Area { get; set; } = "";

        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string Cargo { get; set; } = "";
    }

    // Se manda en PUT api/usuarios/{id}. No cambia email ni contraseña.
    // El cambio de rol, área o cargo queda en la auditoría.
    // La API no deja desactivar a un empleado que lidera un reporte en curso (409).
    public class UsuarioUpdateDto
    {
        [Required(ErrorMessage = "El nombre es obligatorio")]
        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string Nombre { get; set; } = "";

        [Required(ErrorMessage = "El rol es obligatorio")]
        [RegularExpression("^(Ciudadano|Empleado|Administrador)$", ErrorMessage = "Rol no válido")]
        public string Rol { get; set; } = "";

        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string Area { get; set; } = "";

        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string Cargo { get; set; } = "";

        public bool Activo { get; set; } = true;
    }
}
