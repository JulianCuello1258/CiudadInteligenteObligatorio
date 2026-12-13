// Controles y estilos compartidos (patrón ui.tsx de SIGMA_Integral, clase 14),
// con los colores institucionales de la web (wwwroot/app.css).
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { slug } from "../constants/catalogos";

export const colors = {
  navy: "#003366",
  navyDark: "#002347",
  blue: "#005ea5",
  sky: "#2b7bb9",
  gold: "#c49a2c",
  bg: "#f4f6f9",
  surface: "#ffffff",
  surfaceAlt: "#f8fafc",
  border: "#d5dce4",
  text: "#1d2939",
  muted: "#52606d",
  successBg: "#edf7f0",
  successText: "#1b5e34",
  successBorder: "#b7dfc4",
  dangerBg: "#fdf2f2",
  dangerText: "#9b1c1c",
  dangerBorder: "#f3c6c6",
  warnBg: "#fef9ec",
  warnText: "#7c5800",
  warnBorder: "#edd79a",
};

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  kicker: { fontSize: 12, fontWeight: "700", color: colors.gold, textTransform: "uppercase", letterSpacing: 1 },
  title: { fontSize: 24, fontWeight: "700", color: colors.navy },
  h2: { fontSize: 18, fontWeight: "700", color: colors.navy },
  sub: { fontSize: 15, color: colors.muted, lineHeight: 21 },
  text: { fontSize: 15, color: colors.text, lineHeight: 21 },
  small: { fontSize: 13, color: colors.muted },
  bold: { fontWeight: "700", color: colors.text },
  card: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: { fontSize: 14, color: colors.text, fontWeight: "600" },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
  },
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap", alignItems: "center" },
  btn: {
    backgroundColor: colors.navy,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 48, // blanco táctil de 48 dp (presentación Mobile UX/UI, "Tacto, gestos y respuesta")
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: { color: "white", fontWeight: "600", fontSize: 15 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#e8eef5",
    minHeight: 48,
    justifyContent: "center",
  },
  chipSelected: { backgroundColor: colors.navy },
  error: { color: colors.dangerText, fontSize: 13 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
});

// ---------- Botón ----------
type Variante = "primary" | "secondary" | "outline" | "danger";
export function Button({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: Variante;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const fondo: Record<Variante, ViewStyle> = {
    primary: { backgroundColor: colors.navy },
    secondary: { backgroundColor: "#e8eef5" },
    outline: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.blue },
    danger: { backgroundColor: colors.dangerText },
  };
  const colorTexto = variant === "secondary" ? colors.navy : variant === "outline" ? colors.blue : "white";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.btn, fondo[variant], (disabled || pressed) && { opacity: disabled ? 0.5 : 0.8 }, style]}
    >
      <Text style={[styles.btnText, { color: colorTexto }]}>{title}</Text>
    </Pressable>
  );
}

// ---------- Campo de texto con etiqueta y mensaje de validación ----------
export function Field({
  label,
  error,
  help,
  style,
  ...props
}: TextInputProps & { label: string; error?: string | null; help?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#98a2b3"
        {...props}
        style={[styles.input, props.multiline && { minHeight: 100, textAlignVertical: "top" }, !!error && { borderColor: colors.dangerText }, style]}
      />
      {help ? <Text style={styles.small}>{help}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

// ---------- Campo de fecha con calendario (reemplaza a <input type="date"> de la web) ----------
// Al tocarlo se abre el calendario del celular. El valor sigue siendo texto "AAAA-MM-DD",
// el mismo formato que antes se escribía a mano y que espera la API.
const aTexto = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const aFecha = (t: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date();
};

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
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Pressable
          onPress={abrir}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={[styles.input, { flex: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, !!error && { borderColor: colors.dangerText }]}
        >
          <Text style={{ fontSize: 16, color: mostrar ? colors.text : "#98a2b3" }}>{mostrar || placeholder}</Text>
        </Pressable>
          <Pressable onPress={() => onChangeText("")} accessibilityRole="button" accessibilityLabel={`Limpiar ${label}`} style={{ padding: 8 }}>
            <Text style={{ color: colors.navy, fontWeight: "700" }}>Limpiar</Text>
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

// ---------- Selector de opciones con chips (reemplaza a <select>) ----------
export function Select<T extends string | number>({
  label,
  items,
  value,
  onChange,
  vacio,
  error,
}: {
  label?: string;
  items: { value: T; label: string }[];
  value: T | null | undefined;
  onChange: (v: T | null) => void;
  vacio?: string; // texto de la opción "sin seleccionar" (si no se pasa, no aparece)
  error?: string | null;
}) {
  const opciones: { value: T | null; label: string }[] = vacio ? [{ value: null, label: vacio }, ...items] : items;
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={[styles.row, { flexWrap: "nowrap" }]}>
          {opciones.map((o) => {
            const sel = (value ?? null) === o.value;
            return (
              <Pressable key={String(o.value)} onPress={() => onChange(o.value)} style={[styles.chip, sel && styles.chipSelected]}>
                <Text style={{ color: sel ? "white" : colors.navy, fontWeight: "600" }}>{o.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

// Lista de strings -> items de Select
export const opciones = (lista: string[]) => lista.map((x) => ({ value: x, label: x }));

// ---------- Casilla (checkbox) ----------
export function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable onPress={() => onChange(!value)} style={[styles.row, { flexWrap: "nowrap" }]} accessibilityRole="checkbox" accessibilityState={{ checked: value }}>
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 4,
          borderWidth: 2,
          borderColor: colors.navy,
          backgroundColor: value ? colors.navy : "white",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {value ? <Text style={{ color: "white", fontWeight: "700" }}>✓</Text> : null}
      </View>
      <Text style={[styles.text, { flexShrink: 1 }]}>{label}</Text>
    </Pressable>
  );
}

// ---------- Tarjeta ----------
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ---------- Encabezado de página (kicker + título + descripción) ----------
export function Encabezado({ kicker, titulo, descripcion }: { kicker?: string; titulo: string; descripcion?: string }) {
  return (
    <View style={{ gap: 4 }}>
      {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
      <Text style={styles.title}>{titulo}</Text>
      {descripcion ? <Text style={styles.sub}>{descripcion}</Text> : null}
    </View>
  );
}

// ---------- Avisos (alert de bootstrap) ----------
// Si se pasa onReintentar se muestra el botón "Reintentar": la presentación Arquitectura Limpia
// (Cheat Sheet de estados) pide que un error de servidor tenga siempre un botón para reintentar.
export function Aviso({
  tipo = "danger",
  texto,
  onReintentar,
}: {
  tipo?: "danger" | "success" | "warn" | "info";
  texto?: string | null;
  onReintentar?: () => void;
}) {
  if (!texto) return null;
  const c = {
    danger: [colors.dangerBg, colors.dangerText, colors.dangerBorder],
    success: [colors.successBg, colors.successText, colors.successBorder],
    warn: [colors.warnBg, colors.warnText, colors.warnBorder],
    info: ["#eef3f9", colors.navy, "#c6d7eb"],
  }[tipo];
  return (
    <View
      accessibilityRole={tipo === "danger" ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      style={{ backgroundColor: c[0], borderColor: c[2], borderWidth: 1, borderRadius: 8, padding: 12, gap: 10 }}
    >
      <Text style={{ color: c[1], fontSize: 14, lineHeight: 20 }}>{texto}</Text>
      {onReintentar ? <Button title="Reintentar" variant="outline" onPress={onReintentar} /> : null}
    </View>
  );
}

// ---------- Cargando / vacío ----------
export function Cargando({ texto = "Cargando..." }: { texto?: string }) {
  return (
    <View style={{ padding: 24, alignItems: "center", gap: 8 }}>
      <ActivityIndicator color={colors.navy} />
      <Text style={styles.sub}>{texto}</Text>
    </View>
  );
}

export function Vacio({ titulo, texto, children }: { titulo: string; texto?: string; children?: React.ReactNode }) {
  return (
    <Card style={{ alignItems: "center" }}>
      <Text style={styles.h2}>{titulo}</Text>
      {texto ? <Text style={[styles.sub, { textAlign: "center" }]}>{texto}</Text> : null}
      {children}
    </Card>
  );
}

// ---------- Etiquetas de estado / prioridad (Estilos.Estado / Estilos.Prioridad de la web) ----------
const coloresEstado: Record<string, [string, string, string]> = {
  reportado: ["#eef3f9", "#003366", "#c6d7eb"],
  verificado: [colors.warnBg, colors.warnText, colors.warnBorder],
  "en-revision": [colors.warnBg, colors.warnText, colors.warnBorder],
  asignado: ["#eef0fb", "#3b3f9e", "#cbd0f2"],
  "en-proceso": ["#e8f4fb", "#075985", "#b6dbf0"],
  "en-reparacion": ["#e8f4fb", "#075985", "#b6dbf0"],
  solucionado: [colors.successBg, colors.successText, colors.successBorder],
  finalizada: [colors.successBg, colors.successText, colors.successBorder],
  disponible: [colors.successBg, colors.successText, colors.successBorder],
  activo: [colors.successBg, colors.successText, colors.successBorder],
  rechazado: [colors.dangerBg, colors.dangerText, colors.dangerBorder],
  inactivo: [colors.dangerBg, colors.dangerText, colors.dangerBorder],
  planificada: ["#eef3f9", "#003366", "#c6d7eb"],
  "en-ejecucion": ["#e8f4fb", "#075985", "#b6dbf0"],
  "en-uso": ["#e8f4fb", "#075985", "#b6dbf0"],
  duplicado: ["#f1f2f4", "#52606d", "#d9dde3"],
  "en-mantenimiento": [colors.warnBg, colors.warnText, colors.warnBorder],
};

export function EstadoPill({ estado }: { estado?: string | null }) {
  const c = coloresEstado[slug(estado)] ?? ["#f1f2f4", "#52606d", "#d9dde3"];
  return (
    <View style={{ backgroundColor: c[0], borderColor: c[2], borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start" }}>
      <Text style={{ color: c[1], fontSize: 12, fontWeight: "700" }}>{estado || "-"}</Text>
    </View>
  );
}

export function ActivoPill({ activo }: { activo: boolean }) {
  return <EstadoPill estado={activo ? "Activo" : "Inactivo"} />;
}

const coloresPrioridad: Record<string, [string, string]> = {
  alta: [colors.dangerText, "#c0392b"],
  media: [colors.warnText, colors.gold],
  baja: [colors.successText, "#2f855a"],
};

export function PrioridadTag({ prioridad }: { prioridad?: string | null }) {
  if (!prioridad) return <Text style={[styles.small, { fontWeight: "600" }]}>Sin asignar</Text>;
  const c = coloresPrioridad[slug(prioridad)] ?? [colors.muted, colors.muted];
  return (
    <View style={[styles.row, { gap: 5 }]}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c[1] }} />
      <Text style={{ color: c[0], fontSize: 12, fontWeight: "700", textTransform: "uppercase" }}>{prioridad}</Text>
    </View>
  );
}

// Etiqueta chica (inst-tag de la web): "Eres el líder", "Reabierto", "Verificada"...
export function Tag({ texto, tipo = "info" }: { texto: string; tipo?: "ok" | "warn" | "gold" | "info" | "danger" }) {
  const c = {
    ok: [colors.successBg, colors.successText],
    warn: [colors.warnBg, colors.warnText],
    gold: ["#fbf3df", "#7c5800"],
    info: ["#eef3f9", colors.navy],
    danger: [colors.dangerBg, colors.dangerText],
  }[tipo];
  return (
    <View style={{ backgroundColor: c[0], borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, alignSelf: "flex-start" }}>
      <Text style={{ color: c[1], fontSize: 11, fontWeight: "700" }}>{texto}</Text>
    </View>
  );
}

// ---------- Dato "etiqueta: valor" ----------
export function Dato({ label, valor }: { label: string; valor?: React.ReactNode }) {
  return (
    <Text style={styles.text}>
      <Text style={styles.bold}>{label}: </Text>
      {valor === undefined || valor === null || valor === "" ? "-" : valor}
    </Text>
  );
}

// ---------- Paginador ----------
export function Paginador({ pagina, totalPaginas, onCambiar }: { pagina: number; totalPaginas: number; onCambiar: (p: number) => void }) {
  if (totalPaginas <= 1) return null;
  return (
    <View style={[styles.row, { justifyContent: "space-between" }]}>
      <Button title="Anterior" variant="secondary" disabled={pagina <= 1} onPress={() => onCambiar(pagina - 1)} />
      <Text style={styles.sub}>
        Página {pagina} de {totalPaginas}
      </Text>
      <Button title="Siguiente" variant="secondary" disabled={pagina >= totalPaginas} onPress={() => onCambiar(pagina + 1)} />
    </View>
  );
}
