using System.Text;
using System.Text.Json;
using CiudadInteligenteObligatorio.DTOs;
using Microsoft.AspNetCore.Components.Server.ProtectedBrowserStorage;

namespace CiudadInteligenteObligatorio.Service
{
    // Guarda quién está logueado.
    // Es "Scoped": hay una por pestaña del navegador (una por circuito de Blazor).
    // Además se copia en el sessionStorage del navegador (encriptado), así al apretar F5 no se pierde.
    public class SesionUsuario
    {
        private const string Clave = "sesion";
        private readonly ProtectedSessionStorage _storage;
        private Task? _restaurando;

        public SesionUsuario(ProtectedSessionStorage storage)
        {
            _storage = storage;
        }

        public string? Token { get; private set; }
        public string? Nombre { get; private set; }
        public string? Rol { get; private set; }
        public int UsuarioId { get; private set; }
        public DateTime ExpiraUtc { get; private set; }

        // Logueado = hay token y todavía no venció (el token de la API dura 60 minutos)
        public bool EstaLogueado => !string.IsNullOrEmpty(Token) && ExpiraUtc > DateTime.UtcNow;

        // Aviso para que el menú y las páginas se actualicen cuando alguien entra o sale
        public event Action? Cambio;

        public bool TieneRol(params string[] roles)
        {
            return EstaLogueado && Rol != null && roles.Contains(Rol);
        }

        public async Task IniciarAsync(LoginRespuesta respuesta)
        {
            Token = respuesta.AccessToken;
            Nombre = respuesta.Nombre;
            Rol = respuesta.Rol;
            ExpiraUtc = respuesta.ExpiresAtUtc == default
                ? DateTime.UtcNow.AddHours(1)
                : respuesta.ExpiresAtUtc.ToUniversalTime();
            UsuarioId = LeerUsuarioId(respuesta.AccessToken);

            try
            {
                await _storage.SetAsync(Clave, new DatosSesion
                {
                    Token = Token,
                    Nombre = Nombre,
                    Rol = Rol,
                    UsuarioId = UsuarioId,
                    ExpiraUtc = ExpiraUtc
                });
            }
            catch (Exception)
            {
                // Si no se pudo guardar en el navegador, la sesión igual sigue en memoria
            }

            Cambio?.Invoke();
        }

        public async Task CerrarAsync()
        {
            Token = null;
            Nombre = null;
            Rol = null;
            UsuarioId = 0;
            ExpiraUtc = default;

            try
            {
                await _storage.DeleteAsync(Clave);
            }
            catch (Exception)
            {
            }

            Cambio?.Invoke();
        }

        // Recupera la sesión guardada en el navegador (después de un F5).
        // Solo se puede llamar cuando la página ya es interactiva (OnAfterRenderAsync).
        // Aunque la llamen varios componentes a la vez, se ejecuta una sola vez.
        public Task RestaurarAsync()
        {
            _restaurando ??= RestaurarInternoAsync();
            return _restaurando;
        }

        private async Task RestaurarInternoAsync()
        {
            if (EstaLogueado)
            {
                return;
            }

            try
            {
                var resultado = await _storage.GetAsync<DatosSesion>(Clave);
                if (resultado.Success && resultado.Value != null && resultado.Value.ExpiraUtc > DateTime.UtcNow)
                {
                    Token = resultado.Value.Token;
                    Nombre = resultado.Value.Nombre;
                    Rol = resultado.Value.Rol;
                    UsuarioId = resultado.Value.UsuarioId;
                    ExpiraUtc = resultado.Value.ExpiraUtc;
                    Cambio?.Invoke();
                }
            }
            catch (Exception)
            {
                // Datos viejos o corruptos: se sigue sin sesión
            }
        }

        // El token JWT tiene 3 partes separadas por puntos: encabezado.datos.firma
        // En "datos" (base64) viene el claim "sub" con el Id del usuario
        private static int LeerUsuarioId(string token)
        {
            try
            {
                var partes = token.Split('.');
                if (partes.Length < 2)
                {
                    return 0;
                }

                var datos = partes[1].Replace('-', '+').Replace('_', '/');
                switch (datos.Length % 4)
                {
                    case 2: datos += "=="; break;
                    case 3: datos += "="; break;
                }

                var json = Encoding.UTF8.GetString(Convert.FromBase64String(datos));
                using var documento = JsonDocument.Parse(json);

                if (documento.RootElement.TryGetProperty("sub", out var sub))
                {
                    if (sub.ValueKind == JsonValueKind.Number)
                    {
                        return sub.GetInt32();
                    }
                    if (int.TryParse(sub.GetString(), out var id))
                    {
                        return id;
                    }
                }
            }
            catch (Exception)
            {
            }
            return 0;
        }

        // Lo que se guarda en el navegador
        public class DatosSesion
        {
            public string? Token { get; set; }
            public string? Nombre { get; set; }
            public string? Rol { get; set; }
            public int UsuarioId { get; set; }
            public DateTime ExpiraUtc { get; set; }
        }
    }
}
