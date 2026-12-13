// Ejecuta alCambiar cuando valor cambia, durante el render (patrón "ajustar estado al cambiar una prop"
// de React): evita el render extra de un useEffect que solo hace setState.
import { useState } from "react";

export function useAlCambiar<T>(valor: T, alCambiar: (nuevo: T) => void) {
  const [previo, setPrevio] = useState(valor);
  if (!Object.is(previo, valor)) {
    setPrevio(valor);
    alCambiar(valor);
  }
}
