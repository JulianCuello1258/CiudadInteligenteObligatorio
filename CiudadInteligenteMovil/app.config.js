// Configuración dinámica (clase 11, Ejemplo_SIGMA_Push_Real_Expo_SDK_58/mobile/app.config.js).
// google-services.json (Firebase) no se sube a git: en los builds de EAS llega como variable de
// archivo GOOGLE_SERVICES_FILE (eas env:set ... --type file). En local se usa el archivo si existe.
const fs = require("fs");
const app = require("./app.json");

const archivoLocal = fs.existsSync("./google-services.json") ? "./google-services.json" : undefined;

module.exports = {
  expo: {
    ...app.expo,
    android: {
      ...app.expo.android,
      googleServicesFile: process.env.GOOGLE_SERVICES_FILE ?? archivoLocal,
    },
  },
};
