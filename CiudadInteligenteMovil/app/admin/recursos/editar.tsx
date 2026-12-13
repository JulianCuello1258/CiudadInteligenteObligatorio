// Alta y edición de un recurso (Pages/Admin/Recursos/EditarRecurso.razor).
// La misma pantalla sirve para crear (sin id) y para editar (con id).
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { recursoApi } from "../../../src/services";
import { RecursoDto } from "../../../src/types";
import { RequiereRol } from "../../../src/components/Reutilizables";
import { EstadosRecurso, TiposRecurso } from "../../../src/constants/catalogos";
import { Aviso, Button, Card, Cargando, colors, Encabezado, Field, opciones, Select, styles } from "../../../src/components/ui";

type Errores = Partial<Record<"nombre" | "tipo" | "estado" | "descripcion", string>>;

export default function EditarRecurso() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const recursoId = id ? Number(id) : 0;
  const esNuevo = recursoId === 0;

  const [recurso, setRecurso] = useState<RecursoDto>({
    id: 0,
    nombre: "",
    tipo: "",
    estado: "Disponible",
    descripcion: "",
    reporteId: null,
  });
  const [errores, setErrores] = useState<Errores>({});
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (campo: keyof RecursoDto) => (v: string | null) => setRecurso((r) => ({ ...r, [campo]: v ?? "" }));

  useEffect(() => {
    (async () => {
      setCargando(true);
      try {
        if (!esNuevo) {
          const r = await recursoApi.getById(recursoId);
          setRecurso({ ...r, descripcion: r.descripcion ?? "" });
        }
      } catch (e: any) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    })();
  }, [recursoId, esNuevo]);

  // Mismas reglas que los atributos de RecursoDto de la web
  function validar() {
    const v: Errores = {};
    if (!recurso.nombre.trim()) v.nombre = "El nombre es obligatorio";
    else if (recurso.nombre.length > 100) v.nombre = "Máximo 100 caracteres";
    if (!recurso.tipo) v.tipo = "El tipo es obligatorio";
    else if (!TiposRecurso.includes(recurso.tipo)) v.tipo = "Tipo no válido";
    if (!recurso.estado) v.estado = "El estado es obligatorio";
    else if (!EstadosRecurso.includes(recurso.estado)) v.estado = "Estado no válido";
    if ((recurso.descripcion ?? "").length > 500) v.descripcion = "Máximo 500 caracteres";
    setErrores(v);
    return Object.keys(v).length === 0;
  }

  async function guardar() {
    if (!validar()) return;
    setError(null);
    setGuardando(true);
    try {
      if (esNuevo) await recursoApi.crear(recurso);
      else await recursoApi.actualizar(recursoId, recurso);
      router.dismissTo("/admin/recursos");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: esNuevo ? "Nuevo Recurso" : "Editar Recurso" }} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Encabezado
            kicker="Recursos"
            titulo={esNuevo ? "Nuevo Recurso" : `Editar Recurso N° ${recursoId}`}
            descripcion="Los recursos disponibles se pueden asignar a los reportes."
          />
          <Button title="Volver al listado" variant="secondary" onPress={() => router.dismissTo("/admin/recursos")} />

          {cargando ? (
            <Cargando />
          ) : (
            <>
              <Aviso texto={error} />
              <Card style={{ borderTopWidth: 4, borderTopColor: colors.gold }}>
                <Text style={styles.h2}>Datos del recurso</Text>
                <Field
                  label="Nombre"
                  value={recurso.nombre}
                  onChangeText={set("nombre")}
                  placeholder="Ej: Camioneta Ford Ranger"
                  error={errores.nombre}
                />
                <Select
                  label="Tipo"
                  vacio="Seleccione..."
                  items={opciones(TiposRecurso)}
                  value={recurso.tipo || null}
                  onChange={set("tipo")}
                  error={errores.tipo}
                />
                <Select label="Estado" items={opciones(EstadosRecurso)} value={recurso.estado} onChange={set("estado")} error={errores.estado} />
                <Field
                  label="Descripción (opcional)"
                  value={recurso.descripcion}
                  onChangeText={set("descripcion")}
                  placeholder="Matrícula, número de inventario, observaciones..."
                  multiline
                  error={errores.descripcion}
                />

                {recurso.reporteId != null ? (
                  <Text style={styles.small}>
                    Se está usando en el{" "}
                    <Text style={{ color: colors.blue, fontWeight: "700" }} onPress={() => router.push(`/reporte/${recurso.reporteId}`)}>
                      reporte #{recurso.reporteId}
                    </Text>
                    . Al cerrarse el reporte vuelve a "Disponible".
                  </Text>
                ) : null}
                <Text style={styles.small}>
                  Si se rompe o se extravía, pásalo a "En mantenimiento" o "Inactivo". Los recursos en uso o en mantenimiento no se pueden
                  asignar a otro reporte.
                </Text>

                <View style={[styles.row, { flexWrap: "nowrap" }]}>
                  <Button title="Cancelar" variant="secondary" style={{ flex: 1 }} onPress={() => router.dismissTo("/admin/recursos")} />
                  <Button title={guardando ? "Guardando..." : "Guardar"} disabled={guardando} style={{ flex: 1 }} onPress={guardar} />
                </View>
              </Card>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </RequiereRol>
  );
}
