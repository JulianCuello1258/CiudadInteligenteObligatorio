// ---------------- MenuFotos ----------------
// Un botón "Subir imágenes" que abre un menú desde abajo para elegir Cámara o Galería.
// Usa el <Modal animationType="slide"> de React Native (como SIGMA_Integral, clase 14), con fondo transparente
// para que quede como hoja inferior. Tocar afuera, "Cancelar" o el botón Atrás de Android lo cierra.
import React, { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "./Button";
import { local } from "./MenuFotos.styles";

export type OrigenFoto = "camara" | "galeria";

export function MenuFotos({
  titulo = "📷 Subir imágenes",
  onElegir,
  disabled = false,
}: {
  titulo?: string;
  onElegir: (origen: OrigenFoto) => void;
  disabled?: boolean;
}) {
  const [abierto, setAbierto] = useState(false);
  const { bottom } = useSafeAreaInsets();

  function elegir(origen: OrigenFoto) {
    setAbierto(false);
    onElegir(origen);
  }

  return (
    <>
      <Button title={titulo} variant="outline" disabled={disabled} onPress={() => setAbierto(true)} />
      <Modal visible={abierto} transparent animationType="slide" onRequestClose={() => setAbierto(false)}>
        <Pressable
          style={local.fondo}
          onPress={() => setAbierto(false)}
          // No accesible: si lo fuera, TalkBack agruparía los botones de adentro. Para cerrar están "Cancelar" y Atrás.
          accessible={false}
        >
          {/* El Pressable interior evita que un toque dentro de la hoja la cierre */}
          <Pressable style={[local.hoja, { paddingBottom: 16 + bottom }]} onPress={() => {}} accessible={false}>
            <View style={local.manija} />
            <Text style={local.titulo} accessibilityRole="header">
              Subir imágenes
            </Text>
            <Button title="📷 Cámara" onPress={() => elegir("camara")} />
            <Button title="🖼 Galería" variant="secondary" onPress={() => elegir("galeria")} />
            <Button title="Cancelar" variant="outline" onPress={() => setAbierto(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
