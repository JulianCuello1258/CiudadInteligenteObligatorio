# Colonia Ciudad Inteligente

Sistema para reportar, gestionar y dar seguimiento a los incidentes de la ciudad (alumbrado, calles, veredas, cables, limpieza, espacios públicos y tránsito).

- **Ciudadanos:** crean reportes con fotos y ubicación, siguen su estado y confirman la solución o reabren el reporte.
- **Empleados:** ven sus tareas, registran avances e informes de jornada con fotos y marcan los reportes como solucionados.
- **Administradores:** verifican, responden, rechazan o marcan duplicados, asignan empleados y recursos, y gestionan usuarios, recursos, obras, estadísticas y auditoría.

## Proyectos de la solución

| Carpeta | Qué es |
|---|---|
| `Obligatorio.Api` | API REST en ASP.NET Core 10 con Entity Framework Core y MySQL. Autenticación con JWT. |
| `CiudadInteligenteObligatorio` | Aplicación web en Blazor Server que consume la API. |
| `CiudadInteligenteMovil` | App móvil en Expo / React Native que usa la misma API. Ver su [README](CiudadInteligenteMovil/README.md). |

La API sigue la estructura `Controllers` → `Service` (+ `Interfaces`) → `Data` (`AppDbContext`), con `Models` para las entidades y `DTOs` para lo que entra y sale de cada endpoint.

## Requisitos

- [.NET SDK 10](https://dotnet.microsoft.com/download)
- MySQL 8 o superior
- Herramienta de migraciones de EF Core: `dotnet tool install --global dotnet-ef`
- Solo para la app móvil: Node.js y Expo Go

## Puesta en marcha

### 1. Configurar la API

Copiar `Obligatorio.Api/.env.example` como `Obligatorio.Api/.env` y completar los valores. El `.env` no se sube a git.

| Variable | Para qué se usa | ¿Obligatoria? |
|---|---|---|
| `ConnectionStrings__DefaultConnection` | Conexión a MySQL, por ejemplo `server=localhost;port=3306;database=Obligatorio_db;user=root;password=...` | Sí |
| `Jwt_Key`, `Jwt_Issuer`, `Jwt_Audience` | Firma de los tokens. `Jwt_Key` debe tener al menos 32 caracteres. | Sí |
| `UPLOADTHING_TOKEN` | Subida de las fotos de reportes e informes | Sí, para subir fotos |
| `GEMINI_API_KEY`, `AI_OBLIGATORIO` | Sugerencia de categoría, tipo y descripción a partir de una foto (Gemini y OpenRouter de respaldo) | No |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Envío por correo del código de acceso de los administradores | No |

### 2. Crear la base de datos

Desde la carpeta raíz de la solución:

```powershell
dotnet ef database update --project Obligatorio.Api
```

Las migraciones crean las tablas, las 7 categorías con sus 42 tipos de problema y un ciudadano de prueba.

### 3. Levantar la API y la web

Opción rápida: ejecutar `IniciarProyecto.bat`. Abre la API y la web en dos ventanas y después abre el navegador en la página de registro.

O a mano, en dos terminales:

```powershell
dotnet run --project Obligatorio.Api --launch-profile https
```

```powershell
dotnet run --project CiudadInteligenteObligatorio --launch-profile https
```

| Aplicación | Dirección |
|---|---|
| API | https://localhost:7001 |
| Web (Blazor) | https://localhost:7270 |

La web lee la dirección de la API de `ApiUrl` en `CiudadInteligenteObligatorio/appsettings.json`.

## Cuentas y roles

- **Ciudadano de prueba:** `ciudadano@prueba.com`, contraseña `Ciudadano123`. Lo crean las migraciones.
- **Nuevos usuarios:** se registran desde la web y siempre quedan como Ciudadano. Un administrador les cambia el rol (y el área y el cargo, si son empleados) desde **Usuarios**.
- **Primer administrador:** registrar un usuario desde la web y darle el rol directamente en la base:

  ```sql
  UPDATE Usuarios SET Rol = 'Administrador' WHERE Email = 'correo@del.usuario';
  ```

- **Código de acceso de los administradores:** al iniciar sesión, los administradores tienen que ingresar un código de 6 caracteres que vence a los 10 minutos. Si las variables `SMTP_*` están configuradas, llega por correo. Si no, se muestra en la consola de la API.

## Estados de un reporte

`Reportado` → `En proceso` → `Solucionado`, o `Rechazado` con un motivo.

- La verificación, la respuesta al ciudadano y la asignación quedan en el historial sin cambiar el estado.
- El reporte pasa a `En proceso` cuando un empleado asignado inicia el trabajo.
- Solo el líder o un administrador lo marcan como `Solucionado`, con al menos una foto del resultado.
- El ciudadano confirma la solución o reabre el reporte, que vuelve a `En proceso` marcado como reabierto.
- Un duplicado no es un estado: queda vinculado al reporte principal.

Todos los cambios quedan en el historial del reporte y en la auditoría, y no se pueden editar ni borrar.
