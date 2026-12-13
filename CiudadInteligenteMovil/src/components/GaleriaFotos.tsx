import React from "react";
import { Image, Linking, Pressable, Text, View } from "react-native";
import { useVerificarFoto } from "../hooks/useVerificarFoto";
import { FotoDto } from "../types";
import { fechaHora } from "../constants/catalogos";
import { styles } from "../styles/globalStyles";
import { Aviso } from "./ui/Aviso";
import { Button } from "./ui/Button";
import { Tag } from "./ui/Pills";
import { local } from "./GaleriaFotos.styles";

// ---------------- GaleriaFotos ----------------
// Muestra las fotos de un reporte o de un avance con su estado.
// Si puedeVerificar (administrador), cada foto sin verificar tiene su botón.
export function GaleriaFotos({
  fotos,
  reporteId,
  puedeVerificar = false,
  mostrarAutor = false,
  textoVacio = "Sin fotos.",
  onVerificada,
}: {
  fotos: FotoDto[];
  reporteId: number;
  puedeVerificar?: boolean;
  mostrarAutor?: boolean;
  textoVacio?: string;
  onVerificada?: () => void;
}) {
  const { verificando, error, verificar } = useVerificarFoto(reporteId, onVerificada);

  if (fotos.length === 0) return <Text style={styles.sub}>{textoVacio}</Text>;
  return (
    <View style={local.contenedor}>
      <Aviso texto={error} />
      <View style={styles.row}>
        {fotos.map((foto) => (
          <View key={foto.id} style={local.item}>
            <Pressable
              onPress={() => Linking.openURL(foto.url)}
              accessibilityRole="imagebutton"
              accessibilityLabel="Foto del reporte. Toca para verla en grande"
            >
              <Image source={{ uri: foto.url }} style={local.imagen} accessible={false} />
            </Pressable>
            {foto.verificada ? <Tag texto="Verificada" tipo="ok" /> : <Tag texto="Sin verificar" tipo="warn" />}
            <Text style={styles.small}>
              {fechaHora(foto.fechaRegistro)}
              {mostrarAutor && foto.autor ? ` · ${foto.autor}` : ""}
            </Text>
            {puedeVerificar && !foto.verificada ? (
              <Button
                title={verificando === foto.id ? "Guardando..." : "Marcar verificada"}
                variant="outline"
                disabled={verificando === foto.id}
                onPress={() => verificar(foto)}
              />
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}
