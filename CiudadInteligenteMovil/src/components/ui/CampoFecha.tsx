import React from "react";
import { Platform, Pressable, Text, View } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { styles } from "../../styles/globalStyles";
import { aFecha, aTexto } from "./fecha";
import { local } from "./CampoFecha.styles";

// ---------- Campo de fecha con calendario (reemplaza a <input type="date"> de la web) ----------
// Al tocarlo se abre el calendario del celular. El valor sigue siendo texto "AAAA-MM-DD",
// el mismo formato que antes se escribía a mano y que espera la API.
export function CampoFecha({
  label,
  value,
  onChangeText,
  error,
  placeholder = "Elegir fecha",
  opcional = true,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  error?: string | null;
  placeholder?: string;
  opcional?: boolean; // si es true aparece "Quitar" para dejarla vacía (filtros)
}) {
  const [abiertoIOS, setAbiertoIOS] = React.useState(false);

  const abrir = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: aFecha(value),
        mode: "date",
        onChange: (evento, fecha) => {
          if (evento.type === "set" && fecha) onChangeText(aTexto(fecha));
        },
      });
    } else {
      setAbiertoIOS((a) => !a);
    }
  };

  const mostrar = value ? value.split("-").reverse().join("/") : "";

  return (
    <View style={local.contenedor}>
      <Text style={styles.label}>{label}</Text>
      <View style={local.fila}>
        <Pressable
          onPress={abrir}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={[styles.input, local.boton, !!error && local.conError]}
        >
          <Text style={[local.texto, !mostrar && local.placeholder]}>{mostrar || placeholder}</Text>
        </Pressable>
        <Pressable onPress={() => onChangeText("")} accessibilityRole="button" accessibilityLabel={`Limpiar ${label}`} style={local.limpiar}>
          <Text style={local.limpiarTexto}>Limpiar</Text>
        </Pressable>
      </View>
      {Platform.OS === "ios" && abiertoIOS ? (
        <DateTimePicker
          value={aFecha(value)}
          mode="date"
          display="inline"
          onChange={(evento, fecha) => {
            if (evento.type === "set" && fecha) onChangeText(aTexto(fecha));
            setAbiertoIOS(false);
          }}
        />
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}
