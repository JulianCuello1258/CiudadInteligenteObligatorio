# Colonia Ciudad Inteligente - App móvil

Versión móvil de la web Blazor (`CiudadInteligenteObligatorio`). Usa **la misma API** (`Obligatorio.Api`); a la API solo se le agregaron la clave de idempotencia y las notificaciones push.

Tecnologías (las del curso, repo `ctc-ddm`):

- Expo SDK 58 + React Native + TypeScript
- Expo Router (navegación por archivos, Stack + Tabs) - clase 05
- `fetch` contra la API REST con token JWT - clase 06 / clase 14 (SIGMA_Integral)
- `expo-secure-store` (token) y `AsyncStorage` (URL de la API) - clase 07 / clase 14
- `expo-image-picker` (cámara y galería) - clase 09 / clase 14
- `expo-location` + `react-native-maps` (ubicación y mapa) - clase 10

## Estructura (Arquitectura Limpia: pantalla -> hook -> servicio)

```
app/                      Rutas de Expo Router: solo re-exportan la pantalla de src/screens
src/
  screens/<Área>/         Pantallas (solo arman la interfaz) + sus estilos (*.styles.ts)
  hooks/                  Un hook por pantalla (useMisReportes, useTarea...) y useCarga genérico:
                          devuelven { datos, cargando, error, recargar } y las acciones
  services/               Cliente HTTP (equivale a ApiBase.cs) y un servicio por dominio
                          (equivalen a los *ApiService.cs de la web), cola sin conexión, avisos y push
  components/ui/          Componentes visuales chicos (Button, Field, Card, Aviso...)
  components/             Compartidos (equivalen a Components/Reutilizables de la web: fotos, mapa,
                          tarjeta de reporte, permiso por rol) y subcarpetas con piezas por área
  context/                Sesión (equivale a SesionUsuario.cs)
  config/api.ts           Dirección de la API (como src/config/api.ts de clase08 y clase09)
  types/                  DTOs por dominio (iguales a los de la web, en camelCase)
  theme/theme.ts          Colores, espacios, radios y tamaños de letra
  styles/                 Estilos compartidos (globalStyles.ts) y de los layouts de navegación
  utils/                  Funciones puras (por ejemplo, el UUID de la clave de idempotencia)
```

### Diagrama de capas

```
 app/ (rutas)        src/screens        src/hooks             src/services            Obligatorio.Api
 ──────────── ─────► ──────────── ────► ─────────────── ────► ─────────────────── ────► ───────────────
 reporte/[id].tsx    DetalleReporte     useDetalleReporte     reporteApi (reportes)   api/reportes/{id}
                     Screen             (datos, cargando,      http.ts (fetch, token,
                     (solo interfaz)     error, acciones)      ApiError, copia local)
                          │                   │                       │
                          ▼                   ▼                       ▼
                     src/components      *Logica.ts            cola*.ts (sin conexión)
                     (piezas visuales)   (reglas puras,         AsyncStorage / NetInfo
                                          con tests)
```

- **Pantalla:** arma la interfaz con los datos del hook. No llama a la API.
- **Hook:** carga los datos, guarda el estado de la pantalla y expone las acciones.
- **Servicio:** habla con la API (un solo `fetch`, en `http.ts`) y con el almacenamiento del celular.
- **Lógica (`*Logica.ts`, `validacion*.ts`):** funciones puras (validar, filtrar, ordenar), probadas con Jest.

Reglas que sigue el código (presentaciones de arquitectura): archivos de menos de 100 líneas, estilos
fuera del JSX (`StyleSheet` en archivos `*.styles.ts`), las pantallas no llaman a la API (lo hace su
hook a través de los servicios) y commits chicos con prefijo (`feat:`, `refactor:`, `test:`).

## Cómo correrla

0. Si la base de datos es nueva o la API tiene migraciones sin aplicar (por ejemplo en otra PC), desde la carpeta `Obligatorio.Api`:

   ```powershell
   dotnet ef database update
   ```

1. Levantar la API. La forma más simple es iniciarla desde Visual Studio, como siempre (junto con la web):
   sus perfiles de inicio también escuchan en la red en `http://0.0.0.0:5050`, que es lo que usa el celular.
   El código de verificación del administrador aparece en la consola de la API que abre Visual Studio.

   Sin Visual Studio, desde esta carpeta:

   ```powershell
   npm run api
   ```

   Si Windows pregunta por el firewall, permitir el acceso.

2. En otra terminal, instalar y arrancar la app:

   ```powershell
   npm install
   npm start
   ```

   `npm start` es `npx expo start --go`: como la app tiene `expo-dev-client` (para las push), sin `--go`
   Expo arranca en modo development build y Expo Go no la abre.

3. Abrir con **Expo Go** (celular en la misma Wi-Fi que la PC).

La dirección de la API se detecta sola: Expo Go sabe desde qué PC cargó la app
(`Constants.expoConfig.hostUri`) y la app usa esa IP con el puerto 5050. Al cambiar de red
(casa, instituto) no hay que tocar nada. Si hace falta otra dirección, se puede escribir a mano en
**"Configurar dirección de la API"** (login) o **Cuenta → Dirección de la API**, y volver a la
automática con el botón **"Usar la IP de esta PC"**.

## Avisos y notificaciones push (clase 11)

Se activan en **Cuenta → Activar avisos** (el permiso se pide desde ese botón, no al abrir la app).
Avisan lo mismo en los dos modos:

- Ciudadano y Empleado: uno de sus reportes cambió de estado.
- Empleado: le asignaron una tarea nueva.
- Administrador: entró un reporte nuevo.

Al tocar el aviso se abre el detalle del reporte o de la tarea.

- **En Expo Go:** notificaciones **locales** (ejemplo `01-notificacion-local`), porque Expo Go no
  tiene push remotas desde SDK 53. La app revisa la API al iniciar sesión, al volver a primer plano y
  cada 60 segundos mientras está abierta.
- **En un development build:** notificaciones **push reales** (ejemplo `Ejemplo_SIGMA_Push_Real_Expo_SDK_58`).
  La app manda su token de Expo Push a la API (`POST api/dispositivos/push-token`, se quita al cerrar
  sesión) y la API avisa por la Expo Push API cuando pasa algo, aunque la app esté cerrada. La API
  revisa los recibos cada 15 minutos y desactiva los tokens que Expo marca como `DeviceNotRegistered`.

### Cómo hacer el development build (una sola vez)

1. Crear una cuenta en https://expo.dev y en la terminal de esta carpeta: `npx eas-cli login` y
   `npx eas-cli init` (guarda el `projectId` en `app.json`).
2. En https://console.firebase.google.com crear un proyecto, agregar una app Android con el paquete
   **`com.ciudadinteligente.movil`** y descargar `google-services.json` a esta carpeta (no se sube a git).
3. En Firebase → Configuración del proyecto → Cuentas de servicio → **Generar nueva clave privada**.
   Guardar ese JSON fuera del repo.
4. `npx eas-cli credentials --platform android` → perfil `development` → Google Service Account →
   **Upload a Google Service Account Key** (el JSON del paso 3) → elegirla para **FCM V1**.
5. Subir `google-services.json` a EAS como variable de archivo (porque no está en git):
   `npx eas-cli env:set development --name GOOGLE_SERVICES_FILE --value ./google-services.json --type file --visibility secret --non-interactive`
6. `npx eas-cli build --profile development --platform android`, instalar el APK en el celular y
   arrancar con `npm run start:build` (`npx expo start --dev-client --lan`).

Las push solo llegan a un celular físico con ese APK (no a Expo Go ni a un emulador).

## Google Maps (clase 10, Ejemplo_SIGMA_Tareas_MySQL_Mapas_Expo_SDK_58)

En Android el mapa ya es Google Maps. En Expo Go funciona sin hacer nada porque Expo Go trae su
propia clave; en el development build hace falta una clave propia o el mapa queda en gris.

1. En https://console.cloud.google.com crear (o elegir) un proyecto y habilitar **Maps SDK for Android**.
2. Credenciales → **Crear credenciales → Clave de API**. Restringirla a **Apps para Android** con el
   paquete `com.ciudadinteligente.movil` y la huella SHA-1 del build
   (`npx eas-cli credentials --platform android` → `development` la muestra), y a la API **Maps SDK for Android**.
3. Cargar la clave en EAS (no se sube a git):
   `npx eas-cli env:set development --name GOOGLE_MAPS_ANDROID_KEY --value <la clave> --visibility sensitive --non-interactive`
   Para builds locales se puede poner en `.env` (ver `.env.example`).
4. Volver a hacer el development build (`app.config.js` la lee de `GOOGLE_MAPS_ANDROID_KEY`).

## Sin conexión (clase 07, SIGMA_Opcion_1_Express_PostgreSQL_AsyncStorage)

Sigue el ejemplo de AsyncStorage + NetInfo + cola de la clase 07, contra la misma API (no hace falta un endpoint `/sync`):

- **Ver sin conexión:** cada respuesta que llega bien de la API se guarda en el celular (`src/services/copiaLocal.ts`). Si después no hay conexión, se muestra esa copia y el cartel de arriba dice de cuándo son los datos. Solo se ve lo que ya se abrió alguna vez con conexión.
- **Crear sin conexión:** un reporte nuevo (con fotos y ubicación), un avance o un informe de jornada que no se puede mandar queda en una cola guardada en el celular (`src/services/cola.ts`).
- **Enviar la cola:** se envía sola al volver la conexión (NetInfo) y al iniciar sesión, o con **Sincronizar ahora** (en el cartel, en Cuenta y en Mis reportes). Se envía en orden, con los endpoints de siempre. Si se corta a mitad, lo que ya llegó no se repite.
- **Sin duplicados (clave de idempotencia):** cada reporte, foto, avance o informe lleva el encabezado `X-Idempotency-Key` con un UUID. Si la API ya procesó esa clave (por ejemplo, llegó pero se perdió la respuesta), devuelve la misma respuesta y no crea otro. Si la API rechaza algo, queda en Cuenta con el motivo para descartarlo.
- **Necesitan conexión:** iniciar sesión y el código de administrador, el análisis de la foto con IA, las acciones del administrador, marcar como solucionado y el mapa (solo se ve lo que ya estaba cargado).
- **Fotos pendientes:** se achican a 1920 px y JPEG al 80 % al elegirlas (presentación de Hardware) y, al guardarse en la cola, se copian a la carpeta de documentos de la app con `expo-file-system` (como clase09 y clase14). Se borran al subirse o al descartar el pendiente.
- **Límites:** la sesión dura lo que dura el token de la API (60 minutos); vencida, hay que volver a entrar con conexión, y los pendientes se envían después de entrar.
- **Por qué AsyncStorage y no SQLite (Opción 1 y no Opción 2 de la clase 07):** la API ya existe (es la de la web, en C#) y es la fuente de la verdad; la app solo necesita una copia de lo último que vio y una cola corta de envíos. Eso entra en AsyncStorage sin consultas ni migraciones. SQLite (Opción 2) tiene sentido cuando se trabaja mucho tiempo sin conexión con muchos datos y hay que buscar o cruzar datos en el celular.

## Fechas con calendario

Los campos de fecha (filtros de reportes, gestión, estadísticas y obras) abren el calendario del
celular con `@react-native-community/datetimepicker` (viene incluido en Expo Go). No está en las
presentaciones ni en el repo de referencia: se agregó a pedido. El componente es `CampoFecha` en
`src/components/ui/CampoFecha.tsx` y guarda la fecha como texto `AAAA-MM-DD`, el formato que espera la API.

## HTTPS

- **Producción:** la API redirige a HTTPS y manda HSTS, y la app publicada solo acepta direcciones `https://`
  (Seguridad en APIs Móviles, lámina 6).
- **Desarrollo en la red local:** se usa `http://` (el certificado de desarrollo de `localhost` no sirve
  desde el celular).
- **Probar con HTTPS desde el celular** (clase 14, manual `03_Backend_MySQL_Demo_Gratis`, túnel de respaldo):
  instalar `cloudflared`, correr `npm run tunel` (apunta a la API en `http://localhost:5000`), copiar la
  dirección `https://....trycloudflare.com` que muestra y escribirla en **Configurar dirección de la API**.
  La dirección cambia cada vez que se abre el túnel.

## Flujo, validaciones y casos de prueba

Como pide la clase de Navegación y Formularios ("Evidencia del trabajo": instrucciones, flujo
implementado, reglas de validación, casos de prueba y capturas).

### Flujo implementado

- **Ciudadano:** Inicio → Nuevo reporte (foto con IA opcional, mapa, fotos) → Mis reportes → Detalle del reporte.
- **Empleado:** Tareas → Detalle de la tarea → Avance / Informe de jornada.
- **Administrador:** Login → Código de verificación → Gestión → Detalle (verificar, rechazar, responder,
  duplicado, asignar) y pestaña Admin (estadísticas, obras, recursos, usuarios).

### Reglas de validación (las mismas que los DTOs de la web)

| Formulario | Campo | Regla y mensaje |
|---|---|---|
| Login | Correo | Obligatorio y con formato válido ("Correo no válido") |
| Login | Contraseña | Obligatoria |
| Registro | Contraseña | Al menos 8 caracteres; la confirmación tiene que coincidir |
| Código de admin | Código | Obligatorio, 6 caracteres |
| Nuevo reporte | Categoría y tipo | Obligatorios ("Elige una categoría", "Elige el tipo de problema") |
| Nuevo reporte | Descripción | Obligatoria, entre 10 y 1000 caracteres |
| Nuevo reporte | Dirección | Obligatoria, entre 3 y 200 caracteres |
| Nuevo reporte | Ubicación | Elegida en el mapa ("Elige la ubicación en el mapa") |
| Nuevo reporte | Fotos | Hasta 5, de 10 MB cada una; para la IA, JPG/PNG/WEBP de hasta 10 MB |
| Avance / Informe | Descripción | Obligatoria, entre 5 y 2000 caracteres |
| Avance / Informe | Dificultades y abordaje | Máximo 2000 caracteres; recursos usados, máximo 1000 |
| Marcar solucionado | Resultado esperado | Obligatorio; comentario de hasta 1000 caracteres |
| Dirección de la API | URL | Empieza con http:// o https://; en la app publicada, solo https:// |

Las reglas están en `src/screens/Reportes/nuevoReporteLogica.ts`, `src/components/empleado/validacion.ts`
y `src/screens/Auth/validacionAuth.ts`, y tienen tests en las carpetas `__tests__`.

### Casos de prueba manuales

1. **Navegación intacta:** Inicio abre Mis reportes; Mis reportes abre el detalle; el empleado abre una tarea desde Tareas.
2. **Campo vacío:** enviar un reporte sin descripción muestra "La descripción es obligatoria" junto al campo y no se envía.
3. **Valor inválido:** una descripción de menos de 10 caracteres o un código de admin de 5 caracteres muestran su error y no se guardan.
4. **Flujo feliz:** un reporte con datos válidos se crea y se abre su detalle; un informe de jornada válido vuelve a la tarea.
5. **Sin conexión:** en modo avión el reporte queda "Pendiente de enviar"; al volver la red se envía una sola vez.
6. **IA:** al subir una foto aparece la sugerencia con "Aceptar" o "Completar a mano"; si falla, el formulario sigue a mano.

### Capturas

Van en `docs/capturas/` (estados válidos y de error de cada formulario). **Pendiente:** todavía no están;
se sacan desde el celular siguiendo los casos de prueba de arriba.

## Uso de IA

Presentación de seguridad y calidad (clase 06): se registra dónde, cómo y para qué se usó la IA.

- **En la app:** el análisis de la foto del reporte lo hace la API (`OpenRouterService.cs`): Gemini como
  principal y un modelo de OpenRouter de respaldo. La app nunca tiene las claves: solo llama a la API.
  La sugerencia se muestra para aceptar o completar a mano; si la IA falla, el formulario sigue igual.
- **En el desarrollo:** se usó un asistente de programación (Claude Code) para pasar la web a la app,
  revisar el código contra las presentaciones y el repositorio de referencia (ctc-ddm), escribir tests
  y documentación. Cada cambio se revisó, se probó (typecheck, tests, lint) y quedó en un commit chico.
  No se le pasaron claves ni contraseñas: los secretos se cargan a mano en `.env` y en EAS.

## Comprobaciones

```powershell
npm run typecheck
npm test
npm run lint
npx expo-doctor@latest
```
