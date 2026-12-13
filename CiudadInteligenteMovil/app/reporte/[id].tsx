// Detalle de un reporte (Pages/Reportes/DetalleReporte.razor).
// Lo ven todos los roles; cada uno ve sus datos y acciones:
//  - Administrador: autor, autor de las fotos, verificar fotos y "Gestión del reporte"
//  - Empleado del equipo: autor de las fotos y acceso a su tarea
//  - Autor (o administrador): confirmar la solución o reabrir el reporte
import { useCallback, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { reporteApi } from "../../src/services";
import { ApiError } from "../../src/services/api";
import { Categoria, ReporteReadDto } from "../../src/types";
import { useSesion } from "../../src/context/SesionContext";
import { EstadosEnCurso, Solucionado } from "../../src/constants/catalogos";
import { Aviso, Button, Cargando, Encabezado, styles } from "../../src/components/ui";
import { GaleriaFotos, RequiereRol } from "../../src/components/Reutilizables";
import { AvisosReporte, ConfirmarSolucion, estaConfirmado } from "../../src/components/detalle/Avisos";
import { DatosReporte } from "../../src/components/detalle/DatosReporte";
import { Avances, Duplicados, Equipo, Historial, Respuestas } from "../../src/components/detalle/Seguimiento";
import { esDuplicado, estaVerificado, GestionAdmin, sinVerificar } from "../../src/components/detalle/GestionAdmin";
import { Seccion } from "../../src/components/detalle/Seccion";

export default function DetalleReporte() {
  const { id: idParam } = useLocalSearchParams<{ id: string }>();
  const id = Number(idParam);
  return (
    <>
      <Stack.Screen options={{ title: `Reporte #${id}` }} />
      <RequiereRol>
        <Detalle id={id} />
      </RequiereRol>
    </>
  );
}

function Detalle({ id }: { id: number }) {
  const router = useRouter();
  const { sesion, tieneRol } = useSesion();

  const [reporte, setReporte] = useState<ReporteReadDto | null>(null);
  const [principal, setPrincipal] = useState<ReporteReadDto | null>(null);
  const [duplicados, setDuplicados] = useState<ReporteReadDto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const categoriasCargadas = useRef(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const esAdministrador = tieneRol("Administrador");
  // ¿El usuario logueado es quien hizo el reporte?
  const esAutor = !!reporte && reporte.autorId !== 0 && reporte.autorId === sesion?.usuarioId;
  // ¿El usuario logueado es un empleado asignado a este reporte?
  const esDelEquipo = !!reporte && tieneRol("Empleado") && reporte.empleados.some((e) => e.empleadoId === sesion?.usuarioId);
  // Solo se asignan empleados a reportes verificados que Aún no terminaron
  const puedeAsignar = !!reporte && estaVerificado(reporte) && !esDuplicado(reporte) && EstadosEnCurso.includes(reporte.estado);

  // Principal, duplicados y categorías. Si algo falla, la ficha igual se muestra.
  async function cargarRelacionados(r: ReporteReadDto) {
    let p: ReporteReadDto | null = null;
    const dups: ReporteReadDto[] = [];
    try {
      if (r.reportePrincipalId != null) p = await reporteApi.getById(r.reportePrincipalId);
      for (const dupId of r.duplicados) dups.push(await reporteApi.getById(dupId));
    } catch {
      // se muestra lo que se pudo traer
    }
    setPrincipal(p);
    setDuplicados(dups);

    if (esAdministrador && sinVerificar(r) && !categoriasCargadas.current) {
      try {
        setCategorias(await reporteApi.categorias());
        categoriasCargadas.current = true;
      } catch {
        // sin categorías el formulario de verificación queda vacío
      }
    }
  }

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      const r = await reporteApi.getById(id);
      await cargarRelacionados(r);
      setReporte(r);
    } catch (e: any) {
      if (e instanceof ApiError && e.codigo === 404) setError("No se encontró el reporte.");
      else if (e instanceof ApiError && e.codigo === 403) setError("No tienes permiso para ver este reporte.");
      else setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  // Recarga sin mostrar "Cargando..." (por ejemplo, al verificar una foto)
  async function refrescar() {
    try {
      setReporte(await reporteApi.getById(id));
    } catch {
      // Si falla, queda lo que ya se veía
    }
  }

  // Se recarga cada vez que la pantalla vuelve a estar visible (por ejemplo, al volver de Asignar)
  useFocusEffect(
    useCallback(() => {
      void cargar();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]),
  );

  // Cada rol vuelve a su propio listado
  function volver() {
    if (esAdministrador) router.push("/gestion");
    else if (esDelEquipo) router.push("/tareas");
    else if (esAutor) router.push("/mis-reportes");
    else router.push("/reportes");
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Encabezado kicker="Detalle del reporte" titulo={`Reporte ${id}`} />
      <View style={styles.row}>
        {reporte && esAdministrador && puedeAsignar ? (
          <Button title="Asignar empleados y recursos" onPress={() => router.push(`/admin/asignar/${reporte.id}`)} />
        ) : null}
        {esDelEquipo ? <Button title="Ir a mi tarea" onPress={() => router.push(`/tarea/${id}`)} /> : null}
        <Button title="Volver al listado" variant="secondary" onPress={volver} />
      </View>

      {/* Al recargar después de una acción se sigue viendo la ficha (y los mensajes de cada formulario) */}
      {cargando && !reporte ? (
        <Cargando />
      ) : error ? (
        <Aviso texto={error} onReintentar={() => void cargar()} />
      ) : reporte ? (
        <>
          <AvisosReporte reporte={reporte} principal={principal} />

          {reporte.estado === Solucionado && !estaConfirmado(reporte) && (esAutor || esAdministrador) ? (
            <ConfirmarSolucion reporte={reporte} esAutor={esAutor} esAdministrador={esAdministrador} onListo={cargar} />
          ) : null}

          <DatosReporte reporte={reporte} esAdministrador={esAdministrador} />

          {/* El autor de cada foto solo lo ven el administrador y el equipo asignado */}
          <Seccion titulo="Fotos" contador={reporte.fotos.length}>
            <GaleriaFotos
              fotos={reporte.fotos}
              reporteId={reporte.id}
              puedeVerificar={esAdministrador}
              mostrarAutor={esAdministrador || esDelEquipo}
              textoVacio="El reporte no tiene fotos."
              onVerificada={refrescar}
            />
          </Seccion>

          <Respuestas reporte={reporte} />
          <Avances reporte={reporte} />
          <Duplicados duplicados={duplicados} esAdministrador={esAdministrador} />
          <Equipo reporte={reporte} />
          <Historial reporte={reporte} />

          {esAdministrador ? <GestionAdmin reporte={reporte} categorias={categorias} onListo={cargar} /> : null}
        </>
      ) : null}
    </ScrollView>
  );
}
