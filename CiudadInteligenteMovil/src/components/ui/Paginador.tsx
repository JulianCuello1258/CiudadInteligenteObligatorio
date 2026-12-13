import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { styles } from "../../styles/globalStyles";
import { Button } from "./Button";

const local = StyleSheet.create({ fila: { justifyContent: "space-between" } });

// ---------- Paginador ----------
export function Paginador({ pagina, totalPaginas, onCambiar }: { pagina: number; totalPaginas: number; onCambiar: (p: number) => void }) {
  if (totalPaginas <= 1) return null;
  return (
    <View style={[styles.row, local.fila]}>
      <Button title="Anterior" variant="secondary" disabled={pagina <= 1} onPress={() => onCambiar(pagina - 1)} />
      <Text style={styles.sub}>
        Página {pagina} de {totalPaginas}
      </Text>
      <Button title="Siguiente" variant="secondary" disabled={pagina >= totalPaginas} onPress={() => onCambiar(pagina + 1)} />
    </View>
  );
}
