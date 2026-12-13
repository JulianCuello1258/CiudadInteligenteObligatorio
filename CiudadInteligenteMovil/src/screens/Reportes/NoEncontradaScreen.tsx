// Equivale a Pages/NotFound.razor: ruta que no existe.
import { ScrollView } from "react-native";
import { Stack, router } from "expo-router";
import { Button, Card, Encabezado, styles } from "../../components/ui";

export default function NoEncontradaScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: "Página no encontrada" }} />
      <Card>
        <Encabezado
          kicker="Ups"
          titulo="No encontramos esta página"
          descripcion="La página que buscas no existe o no está disponible."
        />
        <Button title="Volver al inicio" onPress={() => router.replace("/")} />
      </Card>
    </ScrollView>
  );
}
