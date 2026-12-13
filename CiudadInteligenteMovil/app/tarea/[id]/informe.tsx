// Informe de jornada (Pages/Empleado/CargarInforme.razor): trabajo realizado, dificultades
// (y cómo se abordaron), recursos utilizados y fotos. Antes de enviarlo se pide una confirmación.
// Una vez enviado no se borra: si tiene un error, se carga una versión nueva
// (?reemplaza=N° del informe) y la anterior se conserva.
import { nuevoUuid } from "../../../src/utils/uuid";
import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { reparacionApi, reporteApi } from "../../../src/services";
import { ApiError, FotoLocal } from "../../../src/services/api";
import { encolarAvance } from "../../../src/services/cola";
import { AvanceCreateDto } from "../../../src/types";
import { useSesion } from "../../../src/context/SesionContext";
import { EstadosEnCurso } from "../../../src/constants/catalogos";
import { Aviso, Button, Card, Cargando, colors, Encabezado, Field, styles, Tag } from "../../../src/components/ui";
import { AltaFotos, confirmar, RequiereRol } from "../../../src/components/Reutilizables";
import { CabeceraCard } from "../../../src/components/empleado/TareaPartes";
import { avanceVacio, ErroresAvance, hayErrores, validarAvance } from "../../../src/components/empleado/validacion";

export default function CargarInforme() {
  const { id, reemplaza } = useLocalSearchParams<{ id: string; reemplaza?: string }>();
  const nReemplaza = reemplaza != null && reemplaza !== "" && !isNaN(Number(reemplaza)) ? Number(reemplaza) : null;
  return (
    <>
      <Stack.Screen options={{ title: "Informe de Jornada" }} />
      <RequiereRol roles={["Empleado"]}>
        <Contenido id={Number(id)} reemplaza={nReemplaza} />
      </RequiereRol>
    </>
  );
}

function Contenido({ id, reemplaza }: { id: number; reemplaza: number | null }) {
  const router = useRouter();
  const { sesion } = useSesion();
  const usuarioId = sesion?.usuarioId ?? 0;

  const [informe, setInforme] = useState<AvanceCreateDto>(avanceVacio("Informe"));
  const [errores, setErrores] = useState<ErroresAvance>({});
  const [fotos, setFotos] = useState<FotoLocal[]>([]);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Si es una corrección, el formulario arranca con los datos del informe anterior.
  // Si no, los recursos utilizados arrancan con los recursos asignados al reporte.
  useEffect(() => {
    (async () => {
      setCargando(true);
      try {
        const reporte = await reporteApi.getById(id);
        if (!reporte.empleados.some((e) => e.empleadoId === usuarioId)) {
          setErrorCarga("No estás asignado a este reporte.");
          return;
        }
        if (!EstadosEnCurso.includes(reporte.estado)) {
          setErrorCarga(`El reporte está ${reporte.estado.toLowerCase()}: ya no se cargan informes.`);
          return;
        }
        if (reemplaza != null) {
          const anterior = reporte.avances.find((a) => a.id === reemplaza && a.tipo === "Informe");
          if (!anterior || anterior.reemplazadoPorId != null || anterior.usuarioId !== usuarioId) {
            setErrorCarga("Ese informe no existe, ya fue corregido o no es tuyo.");
            return;
          }
          setInforme({
            tipo: "Informe",
            descripcion: anterior.descripcion ?? "",
            dificultades: anterior.dificultades ?? "",
            abordajeDificultades: anterior.abordajeDificultades ?? "",
            recursosUsados: anterior.recursosUsados ?? "",
            reemplazaAId: anterior.id,
          });
        } else if (reporte.recursos.length > 0) {
          setInforme((i) => ({ ...i, recursosUsados: reporte.recursos.map((r) => r.nombre).join(", ") }));
        }
      } catch (e: any) {
        setErrorCarga(e.message);
      } finally {
        setCargando(false);
      }
    })();
  }, [id, reemplaza, usuarioId]);

  // Vuelve a la tarea (en la pila normalmente es la pantalla anterior)
  function volverATarea() {
    if (router.canGoBack()) router.back();
    else router.replace(`/tarea/${id}`);
  }

  async function pedirConfirmacion() {
    const e = validarAvance(informe);
    setErrores(e);
    if (hayErrores(e)) return;
    setError(null);
    if (informe.dificultades.trim() && !informe.abordajeDificultades.trim()) {
      setError("Cuenta cómo resolvieron (o van a resolver) las dificultades.");
      return;
    }
    if (fotos.length === 0) {
      setError("Adjunta al menos una foto del trabajo.");
      return;
    }
    if (
      await confirmar(
        "Revisa que todo esté bien: una vez enviado no se puede borrar, solo corregir con una versión nueva.",
        "Sí, enviar informe",
      )
    ) {
      await enviar();
    }
  }

  async function enviar() {
    setEnviando(true);
    setError(null);
    const clave = nuevoUuid();
    try {
      await reparacionApi.agregarAvance(id, { ...informe, tipo: "Informe" }, fotos, clave);
      volverATarea();
    } catch (e: any) {
      // Sin conexión con la API: el informe queda en la cola del celular (modo sin conexión, clase 07)
      if (e instanceof ApiError && e.codigo === 0) {
        try {
          await encolarAvance(id, { ...informe, tipo: "Informe" }, fotos, clave);
        } catch {
          setError("No hay conexión con la API y no se pudo guardar en el celular. Prueba de nuevo.");
          return;
        }
        Alert.alert("Guardado sin conexión", "El informe quedó guardado en el celular y se envía solo cuando vuelva la conexión.");
        volverATarea();
        return;
      }
      setError(`No se pudo enviar el informe: ${e.message}`);
    } finally {
      setEnviando(false);
    }
  }

  const set = (campo: keyof AvanceCreateDto) => (t: string) => setInforme({ ...informe, [campo]: t });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Encabezado
        kicker="Informe del día"
        titulo={`${reemplaza != null ? "Corregir informe" : "Informe de jornada"} — Reporte #${id}`}
        descripcion="Cuenta qué se hizo hoy y agrega fotos del trabajo."
      />
      <Button title="Volver a la tarea" variant="secondary" onPress={volverATarea} />

      {cargando ? (
        <Cargando />
      ) : errorCarga != null ? (
        <Aviso texto={errorCarga} />
      ) : (
        <>
          {reemplaza != null ? (
            <Aviso
              tipo="info"
              texto='Vas a cargar una nueva versión del informe. La versión anterior no se borra: queda guardada como "versión anterior".'
            />
          ) : null}

          <Aviso texto={error} />

          <Card style={{ borderTopWidth: 3, borderTopColor: colors.gold }}>
            <CabeceraCard titulo="Informe de jornada" derecha={<Tag texto="Informe" tipo="gold" />} />

            <Field
              label="Trabajo realizado"
              value={informe.descripcion}
              onChangeText={set("descripcion")}
              placeholder="Qué se hizo en la jornada y cómo quedó"
              multiline
              error={errores.descripcion}
            />
            <Field
              label="Dificultades (si hubo)"
              value={informe.dificultades}
              onChangeText={set("dificultades")}
              placeholder="Ej: El poste estaba en mal estado"
              multiline
              error={errores.dificultades}
            />
            <Field
              label={`¿Cómo las resolvieron o cómo las van a resolver?${informe.dificultades.trim() ? " (obligatorio)" : ""}`}
              value={informe.abordajeDificultades}
              onChangeText={set("abordajeDificultades")}
              placeholder="Ej: Se pidió un poste nuevo, se cambia el jueves"
              multiline
              error={errores.abordajeDificultades}
            />
            <Field
              label="Recursos utilizados"
              value={informe.recursosUsados}
              onChangeText={set("recursosUsados")}
              placeholder="Vehículos, herramientas y materiales usados"
              multiline
              error={errores.recursosUsados}
            />

            <Text style={styles.label}>Fotos del trabajo</Text>
            <AltaFotos fotos={fotos} onCambio={setFotos} maxFotos={null} />

            <View style={[styles.row, { flexWrap: "nowrap" }]}>
              <Button title="Cancelar" variant="secondary" onPress={volverATarea} style={{ flex: 1 }} />
              <Button
                title={enviando ? "Enviando..." : "Enviar informe"}
                disabled={enviando}
                onPress={pedirConfirmacion}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        </>
      )}
    </ScrollView>
  );
}
