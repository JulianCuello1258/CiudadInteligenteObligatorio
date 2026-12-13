import { Alert } from "react-native";

// ---------------- Confirmacion ----------------
// Cuadro "¿Estás seguro?". En el celular se usa el diálogo nativo (Alert).
export function confirmar(mensaje: string, textoConfirmar = "Confirmar"): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert("Confirmar acción", mensaje, [
      { text: "Cancelar", style: "cancel", onPress: () => resolve(false) },
      { text: textoConfirmar, onPress: () => resolve(true) },
    ]);
  });
}
