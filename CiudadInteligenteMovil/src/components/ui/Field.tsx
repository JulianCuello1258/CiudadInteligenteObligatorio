import React from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";
import { colors } from "../../theme/theme";
import { styles } from "../../styles/globalStyles";
import { local } from "./Field.styles";

// ---------- Campo de texto con etiqueta y mensaje de validación ----------
export function Field({
  label,
  error,
  help,
  style,
  ...props
}: TextInputProps & { label: string; error?: string | null; help?: string }) {
  return (
    <View style={local.contenedor}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.placeholder}
        {...props}
        style={[styles.input, props.multiline && local.multilinea, !!error && local.conError, style]}
      />
      {help ? <Text style={styles.small}>{help}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}
