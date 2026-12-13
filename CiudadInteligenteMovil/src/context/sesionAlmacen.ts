// Persistencia de la sesión en expo-secure-store (almacenamiento cifrado).
import * as SecureStore from "expo-secure-store";
import { DatosSesion } from "./sesionLogica";

const CLAVE = "sesion";

export async function leerSesionGuardada(): Promise<DatosSesion | null> {
  const guardada = await SecureStore.getItemAsync(CLAVE);
  return guardada ? JSON.parse(guardada) : null;
}

export async function guardarSesion(s: DatosSesion) {
  await SecureStore.setItemAsync(CLAVE, JSON.stringify(s));
}

export async function borrarSesion() {
  await SecureStore.deleteItemAsync(CLAVE);
}
