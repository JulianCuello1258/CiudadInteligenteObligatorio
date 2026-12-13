// Configurar la dirección de la API. En la web estaba en appsettings.json ("ApiUrl");
// en el celular se usa la IP LAN de la PC donde corre Obligatorio.Api (no localhost).
// Por defecto se detecta sola (la misma PC desde donde Expo Go cargó la app).
import { useEffect, useState } from "react";
import { ScrollView, Text } from "react-native";
import { Stack } from "expo-router";
import { getApiUrl, getApiUrlAutomatica, setApiUrl, usaUrlManual } from "../src/services/api";
import { Aviso, Button, Card, Field, styles } from "../src/components/ui";

export default function CuentaApi() {
  const [url, setUrl] = useState("");
  const [manual, setManual] = useState(false);
  const [ok, setOk] = useState<string | null>(null);
  const automatica = getApiUrlAutomatica();

  async function cargar() {
    setUrl(await getApiUrl());
    setManual(await usaUrlManual());
  }

  useEffect(() => {
    cargar();
  }, []);

  async function guardar() {
    await setApiUrl(url);
    await cargar();
    setOk("Dirección guardada.");
  }

  async function usarAutomatica() {
    await setApiUrl("");
    await cargar();
    setOk("Se está utilizando la IP donde se inició la API automáticamente.");
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: "Configuración de la API" }} />
      <Card>
        <Text style={styles.h2}>Configuración de la API</Text>
        <Text style={styles.sub}>
          {manual
            ? "Estás utilizando una dirección escrita manualmente."
            : "Se está utilizando automáticamente la IP donde se inició la API."}
        </Text>
        <Aviso tipo="success" texto={ok} />
        <Field label="URL de la API" value={url} onChangeText={setUrl} autoCapitalize="none" keyboardType="url" />
        <Button title="Guardar" onPress={guardar} />
        {automatica && (
          <Button
            title={`Utilizar la IP: (${automatica})`}
            variant="secondary"
            onPress={usarAutomatica}
          />
        )}
      </Card>
    </ScrollView>
  );
}
