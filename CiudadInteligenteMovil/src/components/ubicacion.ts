import * as Location from "expo-location";
import { avisarPermisoBloqueado, explicarAntes } from "./permisos";

// Centro inicial de la web: Colonia del Sacramento
export const LatitudInicial = -34.4626;
export const LongitudInicial = -57.84;

// Pide permiso y devuelve la ubicación actual del celular (patrón locationService.ts, clase 10)
export async function ubicacionActual(): Promise<{ latitud: number; longitud: number } | string> {
  let permiso = await Location.getForegroundPermissionsAsync();
  if (!permiso.granted && permiso.canAskAgain) {
    const seguir = await explicarAntes(
      "Usar tu ubicación",
      "La app usa tu ubicación solo para marcar en el mapa dónde está el problema, mientras la usas."
    );
    if (!seguir) return "Sin permiso de ubicación. Marca el lugar tocando el mapa.";
    permiso = await Location.requestForegroundPermissionsAsync();
  }
  if (!permiso.granted) {
    if (!permiso.canAskAgain) avisarPermisoBloqueado("la ubicación");
    return "La app no tiene permiso para acceder a la ubicación. Marca el lugar tocando el mapa.";
  }
  if (!(await Location.hasServicesEnabledAsync())) return "Activa la ubicación o el GPS del celular e intenta nuevamente.";
  try {
    const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return { latitud: p.coords.latitude, longitud: p.coords.longitude };
  } catch {
    return "No se pudo obtener tu ubicación. Marca el lugar tocando el mapa.";
  }
}

// Dirección aproximada de un punto (la web usaba la geocodificación inversa de OpenStreetMap)
export async function direccionDe(latitud: number, longitud: number): Promise<string> {
  try {
    const [d] = await Location.reverseGeocodeAsync({ latitude: latitud, longitude: longitud });
    if (!d) return "";
    return [d.street && (d.streetNumber ? `${d.street} ${d.streetNumber}` : d.street), d.city].filter(Boolean).join(", ");
  } catch {
    return "";
  }
}
