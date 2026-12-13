// Configuración dinámica (clase 11, Ejemplo_SIGMA_Push_Real_Expo_SDK_58/mobile/app.config.js).
// Parte de app.json (llega como `config`) y agrega el google-services.json de Firebase y la clave de
// Google Maps (clase10, Ejemplo_SIGMA_Tareas_MySQL_Mapas_Expo_SDK_58/frontend/app.config.js).
// google-services.json
// no se sube a git, así que en los builds de EAS llega como variable de archivo GOOGLE_SERVICES_FILE
// (eas env:set ... --type file). En local se usa el archivo si existe.
// No hace falta usesCleartextTraffic: el development build es de depuración y ya permite http:// en la
// red local; la app publicada usa https:// (Seguridad en APIs Móviles, lámina 6).
const fs = require("fs");

const archivoLocal = fs.existsSync("./google-services.json") ? "./google-services.json" : undefined;

module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    googleServicesFile: process.env.GOOGLE_SERVICES_FILE ?? archivoLocal,
    config: { ...config.android?.config, googleMaps: { apiKey: process.env.GOOGLE_MAPS_ANDROID_KEY || "" } },
  },
});
