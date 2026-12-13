import { Alert, Linking } from "react-native";
import * as ImagePicker from "expo-image-picker";

// Permiso negado para siempre (el sistema ya no vuelve a preguntar): se ofrece ir a los Ajustes
// de la app, como en el ejemplo de Mapa y Ubicación de la clase 10.
export function avisarPermisoBloqueado(que: string) {
  Alert.alert("Permiso bloqueado", `Para usar ${que} debes habilitar el permiso desde los ajustes de la aplicación.`, [
    { text: "Cancelar", style: "cancel" },
    { text: "Abrir Ajustes", onPress: () => Linking.openSettings() },
  ]);
}

// "Explicar antes" (presentación Arquitectura de Permisos, camino dorado paso 2, y Guía UX de
// Hardware, paso 2): antes del diálogo del sistema se muestra un aviso propio con el motivo.
// Devuelve true si el usuario toca "Continuar".
export function explicarAntes(titulo: string, motivo: string): Promise<boolean> {
  return new Promise((resolve) =>
    Alert.alert(
      titulo,
      `${motivo}\n\nA continuación el celular te va a pedir el permiso.`,
      [
        { text: "Ahora no", style: "cancel", onPress: () => resolve(false) },
        { text: "Continuar", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    )
  );
}

// Permiso de cámara con el ciclo de la clase: verificar, explicar, solicitar, interpretar.
// Devuelve null si se puede usar la cámara, o el mensaje para mostrar si no.
export async function permisoCamara(): Promise<string | null> {
  let permiso = await ImagePicker.getCameraPermissionsAsync();
  if (!permiso.granted && permiso.canAskAgain) {
    const seguir = await explicarAntes(
      "Usar la cámara",
      "La app usa la cámara solo para fotografiar el problema o el trabajo realizado."
    );
    if (!seguir) return "Sin permiso de cámara. Puedes elegir una foto de la galería.";
    permiso = await ImagePicker.requestCameraPermissionsAsync();
  }
  if (!permiso.granted) {
    if (!permiso.canAskAgain) avisarPermisoBloqueado("la cámara");
    return "No hay permiso para usar la cámara. Puedes elegir una foto de la galería.";
  }
  return null;
}
