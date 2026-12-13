# Colonia Ciudad Inteligente - App móvil

Versión móvil de la web Blazor (`CiudadInteligenteObligatorio`). Usa **la misma API** (`Obligatorio.Api`), sin cambios.

Tecnologías (las del curso, repo `ctc-ddm`):

- Expo SDK 58 + React Native + TypeScript
- Expo Router (navegación por archivos, Stack + Tabs) - clase 05
- `fetch` contra la API REST con token JWT - clase 06 / clase 14 (SIGMA_Integral)
- `expo-secure-store` (token) y `AsyncStorage` (URL de la API) - clase 07 / clase 14
- `expo-image-picker` (cámara y galería) - clase 09 / clase 14
- `expo-location` + `react-native-maps` (ubicación y mapa) - clase 10

## Estructura

```
app/                      Pantallas (Expo Router)
  _layout.tsx             Stack raíz + SesionProvider
  login.tsx, registro.tsx, verificar-codigo.tsx, cuenta-api.tsx
  (tabs)/                 Pestañas según el rol (equivalen al menú de la web)
    index.tsx             Inicio
    reportes.tsx          Reportes de la ciudad
    nuevo-reporte.tsx     Nuevo reporte (Ciudadano / Empleado)
    mis-reportes.tsx      Mis reportes (Ciudadano / Empleado)
    tareas.tsx            Mis tareas (Empleado)
    gestion.tsx           Gestión de reportes (Administrador)
    admin.tsx             Menú de administración (Administrador)
    cuenta.tsx            Mi cuenta / cerrar sesión
  reporte/[id].tsx        Detalle de reporte
  tarea/[id]/             Detalle de tarea e informe de jornada
  admin/                  Asignar, estadísticas, auditoría, obras, recursos, usuarios
src/
  services/api.ts         Cliente HTTP (equivale a ApiBase.cs)
  services/index.ts       Un servicio por cada *ApiService.cs de la web
  types/index.ts          DTOs (iguales a los de la web, en camelCase)
  context/SesionContext.tsx  Sesión (equivale a SesionUsuario.cs)
  constants/catalogos.ts  Estados, prioridades, roles... (CosasEstaticasUtiles.cs / Estilos.cs)
  components/             UI compartida y equivalentes de Components/Reutilizables
```

## Cómo correrla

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
   npx expo start
   ```

3. Abrir con **Expo Go** (celular en la misma Wi-Fi que la PC).

La dirección de la API se detecta sola: Expo Go sabe desde qué PC cargó la app
(`Constants.expoConfig.hostUri`) y la app usa esa IP con el puerto 5050. Al cambiar de red
(casa, instituto) no hay que tocar nada. Si hace falta otra dirección, se puede escribir a mano en
**"Configurar dirección de la API"** (login) o **Cuenta → Dirección de la API**, y volver a la
automática con el botón **"Usar la IP de esta PC"**.

## Avisos (notificaciones locales, clase 11)

Se activan en **Cuenta → Activar avisos** (el permiso se pide desde ese botón, no al abrir la app).
Son notificaciones **locales** (`expo-notifications`, como el ejemplo `01-notificacion-local`), porque
las push remotas necesitan un development build, EAS y un endpoint de tokens en la API, que no tiene.
La app revisa la API al iniciar sesión, al volver a primer plano y cada 60 segundos mientras está abierta:

- Ciudadano y Empleado: uno de sus reportes cambió de estado.
- Empleado: le asignaron una tarea nueva.
- Administrador: entró un reporte nuevo.

Al tocar el aviso se abre el detalle del reporte o de la tarea.

## Sin conexión (clase 07, SIGMA_Opcion_1_Express_PostgreSQL_AsyncStorage)

Sigue el ejemplo de AsyncStorage + NetInfo + cola de la clase 07, contra la misma API (no hace falta un endpoint `/sync`):

- **Ver sin conexión:** cada respuesta que llega bien de la API se guarda en el celular (`src/services/copiaLocal.ts`). Si después no hay conexión, se muestra esa copia y el cartel de arriba dice de cuándo son los datos. Solo se ve lo que ya se abrió alguna vez con conexión.
- **Crear sin conexión:** un reporte nuevo (con fotos y ubicación), un avance o un informe de jornada que no se puede mandar queda en una cola guardada en el celular (`src/services/cola.ts`).
- **Enviar la cola:** se envía sola al volver la conexión (NetInfo) y al iniciar sesión, o con **Sincronizar ahora** (en el cartel, en Cuenta y en Mis reportes). Se envía en orden, con los endpoints de siempre. Si se corta a mitad, lo que ya llegó no se repite. Si la API rechaza algo, queda en Cuenta con el motivo para descartarlo.
- **Necesitan conexión:** iniciar sesión y el código de administrador, el análisis de la foto con IA, las acciones del administrador, marcar como solucionado y el mapa (solo se ve lo que ya estaba cargado).
- **Límites:** la sesión dura lo que dura el token de la API (60 minutos); vencida, hay que volver a entrar con conexión, y los pendientes se envían después de entrar. Las fotos pendientes quedan en la carpeta temporal del celular hasta que se envían.

## Fechas con calendario

Los campos de fecha (filtros de reportes, gestión, estadísticas y obras) abren el calendario del
celular con `@react-native-community/datetimepicker` (viene incluido en Expo Go). No está en las
presentaciones ni en el repo de referencia: se agregó a pedido. El componente es `CampoFecha` en
`src/components/ui.tsx` y guarda la fecha como texto `AAAA-MM-DD`, el formato que espera la API.

## Comprobaciones

```powershell
npm run typecheck
npx expo-doctor@latest
```
