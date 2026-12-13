// Alta y edición de una obra (Pages/Admin/Obras/EditarObra.razor).
// La misma pantalla sirve para crear (sin id) y para editar (con id).
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { obraApi } from "../../../src/services";
import { ObraDto } from "../../../src/types";
import { RequiereRol } from "../../../src/components/Reutilizables";
import { EstadosObra } from "../../../src/constants/catalogos";
import { Aviso, Button, Card, Cargando, colors, Encabezado, Field, opciones, Select, styles, CampoFecha } from "../../../src/components/ui";
import { esFechaValida, hoyMasMeses } from "../../../src/components/admin/catalogos/comunes";

type Errores = Partial<Record<"nombre" | "estado" | "ubicacion" | "fechaInicio" | "finEstimado" | "responsable", string>>;

export default function EditarObra() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const obraId = id ? Number(id) : 0;
  const esNueva = obraId === 0;

  const [obra, setObra] = useState<ObraDto>({
    id: 0,
    nombre: "",
    ubicacion: "",
    fechaInicio: hoyMasMeses(0),
    finEstimado: hoyMasMeses(1),
    responsable: "",
    estado: "Planificada",
    reportes: [],
  });
  const [errores, setErrores] = useState<Errores>({});
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (campo: keyof ObraDto) => (v: string | null) => setObra((o) => ({ ...o, [campo]: v ?? "" }));

  useEffect(() => {
    (async () => {
      setCargando(true);
      try {
        if (!esNueva) {
          const o = await obraApi.getById(obraId);
          setObra({ ...o, fechaInicio: o.fechaInicio?.substring(0, 10) ?? "", finEstimado: o.finEstimado?.substring(0, 10) ?? "" });
        }
      } catch (e: any) {
        setError(e.message);
      } finally {
        setCargando(false);
      }
    })();
  }, [obraId, esNueva]);

  // Mismas reglas que los atributos de ObraDto de la web
  function validar() {
    const v: Errores = {};
    if (!obra.nombre.trim()) v.nombre = "El nombre es obligatorio";
    else if (obra.nombre.length > 100) v.nombre = "Máximo 100 caracteres";
    if (!obra.estado) v.estado = "El estado es obligatorio";
    else if (!EstadosObra.includes(obra.estado)) v.estado = "Estado no válido";
    if (!obra.ubicacion.trim()) v.ubicacion = "La ubicación es obligatoria";
    else if (obra.ubicacion.length > 200) v.ubicacion = "Máximo 200 caracteres";
    if (!esFechaValida(obra.fechaInicio)) v.fechaInicio = "Ingresa una fecha válida con el formato AAAA-MM-DD";
    if (!esFechaValida(obra.finEstimado)) v.finEstimado = "Ingresa una fecha válida con el formato AAAA-MM-DD";
    if (!obra.responsable.trim()) v.responsable = "El responsable es obligatorio";
    else if (obra.responsable.length > 100) v.responsable = "Máximo 100 caracteres";
    setErrores(v);
    return Object.keys(v).length === 0;
  }

  async function guardar() {
    if (!validar()) return;
    setError(null);
    // Las fechas son yyyy-MM-dd, así que se pueden comparar como texto
    if (obra.finEstimado < obra.fechaInicio) {
      setError("El fin estimado no puede ser anterior a la fecha de inicio.");
      return;
    }

    setGuardando(true);
    try {
      if (esNueva) await obraApi.crear(obra);
      else await obraApi.actualizar(obraId, obra);
      router.dismissTo("/admin/obras");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: esNueva ? "Nueva Obra" : "Editar Obra" }} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Encabezado
            kicker="Obras Públicas"
            titulo={esNueva ? "Nueva Obra" : `Editar Obra N° ${obraId}`}
            descripcion="Datos de la obra, fechas y departamento responsable."
          />
          <Button title="Volver al listado" variant="secondary" onPress={() => router.dismissTo("/admin/obras")} />

          {cargando ? (
            <Cargando />
          ) : (
            <>
              <Aviso texto={error} />
              <Card style={{ borderTopWidth: 4, borderTopColor: colors.gold }}>
                <Text style={styles.h2}>Datos de la obra</Text>
                <Field
                  label="Nombre"
                  value={obra.nombre}
                  onChangeText={set("nombre")}
                  placeholder="Ej: Repavimentación Av. General Flores"
                  error={errores.nombre}
                />
                <Select label="Estado" items={opciones(EstadosObra)} value={obra.estado} onChange={set("estado")} error={errores.estado} />
                <Field
                  label="Ubicación"
                  value={obra.ubicacion}
                  onChangeText={set("ubicacion")}
                  placeholder="Ej: Av. General Flores entre 18 de Julio y Rivera"
                  error={errores.ubicacion}
                />
                <CampoFecha
                  label="Fecha de inicio"
                  value={obra.fechaInicio}
                  onChangeText={set("fechaInicio")}
                  error={errores.fechaInicio}
                  opcional={false}
                />
                <CampoFecha
                  label="Fin estimado"
                  value={obra.finEstimado}
                  onChangeText={set("finEstimado")}
                  error={errores.finEstimado}
                  opcional={false}
                />
                <Field
                  label="Responsable"
                  value={obra.responsable}
                  onChangeText={set("responsable")}
                  placeholder="Departamento o persona"
                  error={errores.responsable}
                />
                <View style={[styles.row, { flexWrap: "nowrap" }]}>
                  <Button title="Cancelar" variant="secondary" style={{ flex: 1 }} onPress={() => router.dismissTo("/admin/obras")} />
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
