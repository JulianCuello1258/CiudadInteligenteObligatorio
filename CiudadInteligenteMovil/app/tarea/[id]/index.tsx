// Detalle de una tarea (Pages/Empleado/DetalleTarea.razor). Lo que ve el empleado en un reporte asignado:
//  - "Iniciar trabajo": Reportado -> En proceso (solo si tiene al menos un empleado asignado).
//  - Registrar avances con texto y fotos.
//  - Cargar el informe de jornada (y corregir los suyos con una versión nueva).
//  - El líder marca el reporte como solucionado.
// Solo puede modificar los reportes en los que está asignado.
import { nuevoUuid } from "../../../src/utils/uuid";
import { ComponentRef, useCallback, useRef, useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { reparacionApi, reporteApi } from "../../../src/services";
import { ApiError, FotoLocal } from "../../../src/services/api";
import { encolarAvance } from "../../../src/services/cola";
import { AvanceCreateDto, AvanceReadDto, ReporteReadDto } from "../../../src/types";
import { useSesion } from "../../../src/context/SesionContext";
import { EnProceso, EstadosEnCurso, fecha, Reportado } from "../../../src/constants/catalogos";
import {
  Aviso,
  Button,
  Card,
  Cargando,
  colors,
  Encabezado,
  EstadoPill,
  Field,
  PrioridadTag,
  styles,
  Tag,
} from "../../../src/components/ui";
import { AltaFotos, confirmar, GaleriaFotos, RequiereRol } from "../../../src/components/Reutilizables";
import { AvanceItem, CabeceraCard, EquipoCard, HistorialCard } from "../../../src/components/empleado/TareaPartes";
import { SolucionForm } from "../../../src/components/empleado/SolucionForm";
import { avanceVacio, ErroresAvance, hayErrores, validarAvance } from "../../../src/components/empleado/validacion";

export default function DetalleTarea() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <>
      <Stack.Screen options={{ title: `Tarea ${id}` }} />
      <RequiereRol roles={["Empleado"]}>
        <Contenido id={Number(id)} />
      </RequiereRol>
    </>
  );
}

function Contenido({ id }: { id: number }) {
  const router = useRouter();
  const { sesion } = useSesion();
  const usuarioId = sesion?.usuarioId ?? 0;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const [reporte, setReporte] = useState<ReporteReadDto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [mensajeOk, setMensajeOk] = useState(false);

  // Formulario de avance
  const [avance, setAvance] = useState<AvanceCreateDto>(avanceVacio());
  const [erroresAvance, setErroresAvance] = useState<ErroresAvance>({});
  const [fotos, setFotos] = useState<FotoLocal[]>([]);

  // Solo puede modificar el reporte si está asignado
  const estaAsignado = !!reporte && reporte.empleados.some((e) => e.empleadoId === usuarioId);
  // El líder es el único empleado que puede marcar el reporte como solucionado
  const esLider = !!reporte && reporte.empleados.some((e) => e.empleadoId === usuarioId && e.esLider);
  const enCurso = !!reporte && EstadosEnCurso.includes(reporte.estado);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setReporte(await reporteApi.getById(id));
    } catch (e: any) {
      setError(e?.codigo === 404 ? "No se encontró la tarea." : e.message);
    } finally {
      setCargando(false);
    }
  }, [id]);

  // Se recarga cada vez que se vuelve a la pantalla (por ejemplo, después de cargar un informe)
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  function mostrarMensaje(texto: string, ok: boolean) {
    setMensaje(texto);
    setMensajeOk(ok);
    scroll.current?.scrollTo({ y: 0, animated: true });
  }

  // Link a OpenStreetMap con un marcador en la ubicación del reporte
  function abrirMapa() {
    if (reporte?.latitud == null || reporte.longitud == null) return;
    const lat = String(reporte.latitud);
    const lng = String(reporte.longitud);
    void Linking.openURL(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`);
  }

  // Reportado -> En proceso. No se puede sin al menos un empleado asignado.
  async function iniciarTrabajo() {
    if (!(await confirmar("¿Iniciar el trabajo? El reporte pasa a En proceso.", "Sí, iniciar"))) return;
    setMensaje(null);
    if (!reporte || reporte.empleados.length === 0) {
      mostrarMensaje("El reporte no tiene empleados asignados.", false);
      return;
    }
    setTrabajando(true);
    try {
      await reporteApi.cambiarEstado(id, { estado: EnProceso, motivo: "Se inició el trabajo" });
      mostrarMensaje("Trabajo iniciado.", true);
      await cargar();
    } catch (e: any) {
      mostrarMensaje(e.message, false);
    } finally {
      setTrabajando(false);
    }
  }

  async function guardarAvance() {
    const e = validarAvance(avance);
    setErroresAvance(e);
    if (hayErrores(e)) return;
    setTrabajando(true);
    setMensaje(null);
    const clave = nuevoUuid();
    try {
      await reparacionApi.agregarAvance(id, { ...avance, tipo: "Avance" }, fotos, clave);
      setAvance(avanceVacio());
      setFotos([]);
      mostrarMensaje("Avance registrado.", true);
      await cargar();
    } catch (e: any) {
      // Sin conexión con la API: el avance queda en la cola del celular (modo sin conexión, clase 07)
      if (e instanceof ApiError && e.codigo === 0) {
        try {
          await encolarAvance(id, { ...avance, tipo: "Avance" }, fotos, clave);
        } catch {
          mostrarMensaje("No hay conexión con la API y no se pudo guardar en el celular. Prueba de nuevo.", false);
          return;
        }
        setAvance(avanceVacio());
        setFotos([]);
        mostrarMensaje("Sin conexión: el avance quedó guardado en el celular y se envía solo cuando vuelva la conexión.", true);
      } else {
        mostrarMensaje(e.message, false);
      }
    } finally {
      setTrabajando(false);
    }
  }

  // Mientras el reporte no esté terminado, el autor de un informe vigente puede cargar una versión corregida
  function puedeCorregir(item: AvanceReadDto) {
    return estaAsignado && enCurso && item.tipo === "Informe" && item.reemplazadoPorId == null && item.usuarioId === usuarioId;
  }

  async function solucionado() {
    mostrarMensaje("El reporte quedó como Solucionado. Ahora el ciudadano confirma si quedó bien.", true);
    await cargar();
  }

  const avances = reporte
    ? [...reporte.avances].sort((a, b) => new Date(a.fechaRegistro).getTime() - new Date(b.fechaRegistro).getTime())
    : [];

  return (
    <ScrollView ref={scroll} style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={{ gap: 4 }}>
        <Encabezado kicker="Tarea" titulo={`Tarea — Reporte #${id}`} />
        {reporte ? (
          <View style={styles.row}>
            <Text style={styles.sub}>
              {reporte.categoria} · {reporte.tipoProblema}
            </Text>
            {esLider ? <Tag texto="Eres el líder" tipo="gold" /> : null}
          </View>
        ) : null}
      </View>

      <View style={{ gap: 8 }}>
        {estaAsignado && reporte?.estado === Reportado ? (
          <Button title="Iniciar trabajo" disabled={trabajando} onPress={iniciarTrabajo} />
        ) : null}
        {estaAsignado && reporte?.estado === EnProceso ? (
          <Button
            title="Cargar informe de jornada"
            onPress={() => router.push({ pathname: "/tarea/[id]/informe", params: { id: String(id) } })}
          />
        ) : null}
        <Button title="Volver a mis tareas" variant="secondary" onPress={() => router.push("/tareas")} />
      </View>

      {/* Al recargar (después de guardar o al volver) se sigue mostrando lo anterior, así no se pierde lo escrito */}
      {cargando && !reporte ? (
        <Cargando />
      ) : error != null ? (
        <Aviso texto={error} onReintentar={() => void cargar()} />
      ) : reporte ? (
        <>
          {!estaAsignado ? (
            <Aviso tipo="warn" texto="No estás asignado a este reporte: puedes verlo pero no modificarlo." />
          ) : null}

          <Aviso tipo={mensajeOk ? "success" : "danger"} texto={mensaje} />

          {reporte.reabierto && enCurso ? (
            <Aviso tipo="warn" texto="El reporte fue reabierto: el problema seguía. Revisa el motivo en el historial." />
          ) : null}

          {/* Datos del problema */}
          <Card style={{ borderTopWidth: 3, borderTopColor: colors.gold }}>
            <CabeceraCard titulo="Datos del problema" derecha={<EstadoPill estado={reporte.estado} />} />
            <View style={{ gap: 2 }}>
              <Text style={styles.label}>Dirección</Text>
              <Text style={styles.text}>{reporte.direccion}</Text>
              {reporte.latitud != null && reporte.longitud != null ? (
                <Pressable onPress={abrirMapa} accessibilityRole="link">
                  <Text style={{ color: colors.blue, fontSize: 13 }}>Ver en el mapa ↗</Text>
                </Pressable>
              ) : null}
            </View>
            <View style={{ gap: 2 }}>
              <Text style={styles.label}>Prioridad</Text>
              {reporte.prioridad ? (
                <PrioridadTag prioridad={reporte.prioridad} />
              ) : (
                <Text style={[styles.small, { fontWeight: "600" }]}>Sin asignar</Text>
              )}
            </View>
            <View style={{ gap: 2 }}>
              <Text style={styles.label}>Reportado</Text>
              <Text style={styles.text}>{fecha(reporte.fechaRegistro)}</Text>
            </View>
            <View style={{ gap: 2 }}>
              <Text style={styles.label}>Descripción</Text>
              <Text style={styles.text}>{reporte.descripcion}</Text>
            </View>
          </Card>

          {/* Fotos del reporte */}
          <Card>
            <CabeceraCard titulo="Fotos del reporte" derecha={reporte.fotos.length} />
            <GaleriaFotos fotos={reporte.fotos} reporteId={reporte.id} mostrarAutor textoVacio="El reporte no tiene fotos." />
          </Card>

          {/* El líder cierra el trabajo */}
          {esLider && reporte.estado === EnProceso ? <SolucionForm reporteId={reporte.id} onSolucionado={solucionado} /> : null}

          {/* Registrar avance */}
          {estaAsignado && enCurso ? (
            <Card>
              <CabeceraCard titulo="Registrar avance" />
              <Field
                label="¿Qué se hizo?"
                value={avance.descripcion}
                onChangeText={(t) => setAvance({ ...avance, descripcion: t })}
                placeholder="Ej: Se retiró el foco quemado, falta conseguir el repuesto"
                multiline
                error={erroresAvance.descripcion}
              />
              <Text style={styles.label}>Fotos (opcional)</Text>
              <AltaFotos fotos={fotos} onCambio={setFotos} maxFotos={null} />
              <Button title={trabajando ? "Guardando..." : "Guardar avance"} disabled={trabajando} onPress={guardarAvance} />
            </Card>
          ) : null}

          {/* Avances e informes. Los informes no se borran: si uno tenía un error, su autor carga una versión nueva */}
          <Card>
            <CabeceraCard titulo="Avances e informes" derecha={reporte.avances.length} />
            {avances.length === 0 ? <Text style={styles.sub}>Aún no hay avances registrados.</Text> : null}
            {avances.map((item) => (
              <AvanceItem
                key={item.id}
                item={item}
                reporteId={reporte.id}
                puedeCorregir={puedeCorregir(item)}
                onCorregir={() =>
                  router.push({
                    pathname: "/tarea/[id]/informe",
                    params: { id: String(reporte.id), reemplaza: String(item.id) },
                  })
                }
              />
            ))}
          </Card>

          <EquipoCard reporte={reporte} />
          <HistorialCard reporte={reporte} />
        </>
      ) : null}
    </ScrollView>
  );
}
