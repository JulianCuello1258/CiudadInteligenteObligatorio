// Mis Tareas (Pages/Empleado/MisTareas.razor): los reportes asignados al empleado,
// filtrados por estado y paginados. Se marca en cuáles es el líder.
import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { reparacionApi } from "../../src/services";
import { PaginaResultado } from "../../src/types";
import { useSesion } from "../../src/context/SesionContext";
import { EstadosPublicos } from "../../src/constants/catalogos";
import { Aviso, Cargando, Encabezado, opciones, Paginador, Select, styles, Vacio } from "../../src/components/ui";
import { ReporteCard, RequiereRol } from "../../src/components/Reutilizables";

export default function MisTareas() {
  return (
    <RequiereRol roles={["Empleado"]}>
      <Contenido />
    </RequiereRol>
  );
}

function Contenido() {
  const router = useRouter();
  const { sesion } = useSesion();
  const usuarioId = sesion?.usuarioId ?? 0;
  const [tareas, setTareas] = useState<PaginaResultado | null>(null);
  const [pagina, setPagina] = useState(1);
  const [estadoFiltro, setEstadoFiltro] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recargas, setRecargas] = useState(0); // "Reintentar" suma 1 y vuelve a cargar

  // Se recarga al entrar a la pestaña y cada vez que cambia la página o el filtro
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      (async () => {
        setCargando(true);
        setError(null);
        if (usuarioId === 0) {
          setError("No se pudo identificar tu usuario. Cierra sesión y vuelve a entrar.");
          setCargando(false);
          return;
        }
        try {
          const r = await reparacionApi.tareas(usuarioId, pagina, 10, estadoFiltro);
          if (activo) setTareas(r);
        } catch (e: any) {
          if (activo) setError(e.message);
        } finally {
          if (activo) setCargando(false);
        }
      })();
      return () => {
        activo = false;
      };
    }, [usuarioId, pagina, estadoFiltro, recargas]),
  );

  function filtrarEstado(estado: string | null) {
    setEstadoFiltro(estado);
    setPagina(1);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Encabezado
        kicker="Área de Empleados"
        titulo="Mis Tareas"
        descripcion="Los reportes en los que trabajas. Te marcamos en cuáles eres el líder."
      />

      <Select items={opciones(EstadosPublicos)} value={estadoFiltro} onChange={filtrarEstado} vacio="Todas" />

      {cargando ? (
        <Cargando texto="Cargando tus tareas..." />
      ) : error != null ? (
        <Aviso texto={error} onReintentar={() => setRecargas((n) => n + 1)} />
      ) : !tareas || tareas.items.length === 0 ? (
        <Vacio titulo="No tienes tareas asignadas por ahora." />
      ) : (
        <>
          <View style={[styles.row, { justifyContent: "space-between" }]}>
            <Text style={styles.sub}>
              Tareas asignadas: <Text style={styles.bold}>{tareas.total}</Text>
            </Text>
            <Text style={styles.sub}>
              Página <Text style={styles.bold}>{tareas.pagina}</Text> de <Text style={styles.bold}>{tareas.totalPaginas}</Text>
            </Text>
          </View>

          {tareas.items.map((reporte) => (
            <ReporteCard
              key={reporte.id}
              reporte={reporte}
              textoBoton="Abrir tarea"
              empleadoId={usuarioId}
              onVerDetalle={(id) => router.push(`/tarea/${id}`)}
            />
          ))}

          <Paginador pagina={pagina} totalPaginas={tareas.totalPaginas} onCambiar={setPagina} />
        </>
      )}
    </ScrollView>
  );
}
