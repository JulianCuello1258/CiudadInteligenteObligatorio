using System.ComponentModel.DataAnnotations;

namespace Obligatorio.Api.DTOs
{
    public class PushTokenDto
    {
        [Required]
        [MaxLength(200)]
        [RegularExpression(@"^(Expo|Exponent)PushToken\[.+\]$", ErrorMessage = "Token de Expo Push no válido.")]
        public string Token { get; set; } = string.Empty;

        [Required]
        [RegularExpression("^(android|ios)$", ErrorMessage = "La plataforma debe ser android o ios.")]
        public string Plataforma { get; set; } = string.Empty;
    }
}
