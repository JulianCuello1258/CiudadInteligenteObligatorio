// Configurar la dirección de la API. En la web estaba en appsettings.json ("ApiUrl");
// en el celular se usa la IP LAN de la PC donde corre Obligatorio.Api (no localhost).
// Por defecto se detecta sola (la misma PC desde donde Expo Go cargó la app).
import { ScrollView, Text } from "react-native";
import { Stack } from "expo-router";
import { Aviso, Button, Card, Field, styles } from "../../components/ui";
import { useCuentaApi } from "../../hooks/useCuentaApi";

export default function CuentaApiScreen() {
  const c = useCuentaApi();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: "Configuración de la API" }} />
      <Card>
        <Text style={styles.h2}>Configuración de la API</Text>
        <Text style={styles.sub}>
          {c.manual
            ? "Estás utilizando una dirección escrita manualmente."
            : "Se está utilizando automáticamente la IP donde se inició la API."}
        </Text>
        <Aviso tipo="success" texto={c.ok} />
        <Aviso tipo="danger" texto={c.error} />
        <Field label="URL de la API" value={c.url} onChangeText={c.setUrl} autoCapitalize="none" keyboardType="url" />
        <Button title="Guardar" onPress={c.guardar} />
        {c.automatica && <Button title={`Utilizar la IP: (${c.automatica})`} variant="secondary" onPress={c.usarAutomatica} />}
      </Card>
    </ScrollView>
  );
}
