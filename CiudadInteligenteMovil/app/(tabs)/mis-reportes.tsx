// Mis Reportes (Pages/Reportes/MisReportes.razor)
// Los reportes que hizo el usuario logueado (filtro autorId de la API), paginados.
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { ReporteCard, RequiereRol } from "../../src/components/Reutilizables";
import { Pendientes } from "../../src/components/Pendientes";
import { useCola } from "../../src/hooks/useConexion";
import { Aviso, Button, Cargando, Paginador, styles, Vacio } from "../../src/components/ui";
import { reporteApi } from "../../src/services";
import { useSesion } from "../../src/context/SesionContext";
import { PaginaResultado } from "../../src/types";

export default function MisReportes() {
  return (
    <RequiereRol roles={["Ciudadano", "Empleado"]}>
      <ListaMisReportes />
    </RequiereRol>
  );
}

function ListaMisReportes() {
  const router = useRouter();
  const { sesion } = useSesion();
  const [busqueda, setBusqueda] = useState<PaginaResultado>({ items: [], total: 0, pagina: 1, tamanio: 10, totalPaginas: 0 });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pagina = useRef(1);
  const usuarioId = sesion?.usuarioId ?? 0;

  const cargarReportes = useCallback(async () => {
    setCargando(true);
    setError(null);

    if (usuarioId === 0) {
      setError("No se pudo identificar tu usuario. Cierra sesión y vuelve a entrar.");
      setCargando(false);
      return;
    }

    try {
      // El filtro autorId ya existe en la API
      setBusqueda(await reporteApi.buscar({ autorId: usuarioId, pagina: pagina.current, tamanio: 10, ordenarPor: "fecha", descendente: true }));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [usuarioId]);

  // Se recarga cada vez que se entra a la pestaña (por ejemplo, después de crear un reporte)
  useFocusEffect(
    useCallback(() => {
      void cargarReportes();
    }, [cargarReportes]),
  );

  // Cuando termina de enviarse la cola, se recarga para que aparezcan los reportes recién enviados
  const { sincronizando } = useCola();
  const estabaSincronizando = useRef(false);
  useEffect(() => {
    if (estabaSincronizando.current && !sincronizando) void cargarReportes();
    estabaSincronizando.current = sincronizando;
  }, [sincronizando, cargarReportes]);

  function cambiarPagina(p: number) {
    pagina.current = p;
    void cargarReportes();
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={{ gap: 4 }}>
        <Text style={styles.kicker}>Mis reportes</Text>
        <Text style={styles.title}>Mis Reportes</Text>
        <Text style={styles.sub}>Mira en qué estado están tus reportes y las respuestas que recibiste.</Text>
      </View>
      <Button title="Nuevo Reporte" onPress={() => router.push("/nuevo-reporte")} />

      {/* Reportes guardados sin conexión que Aún no llegaron a la API */}
      <Pendientes soloReportes />

      {cargando ? (
        <Cargando texto="Cargando tus reportes..." />
      ) : error ? (
        <Aviso texto={error} onReintentar={() => void cargarReportes()} />
      ) : busqueda.items.length === 0 ? (
        <Vacio titulo="Aún no creaste ningún reporte.">
          <Button title="Crear mi primer reporte" onPress={() => router.push("/nuevo-reporte")} />
        </Vacio>
      ) : (
        <>
          <View style={[styles.row, { justifyContent: "space-between" }]}>
            <Text style={styles.text}>
              Tienes <Text style={styles.bold}>{busqueda.total}</Text> reportes
            </Text>
            <Text style={styles.text}>
              Página <Text style={styles.bold}>{busqueda.pagina}</Text> de <Text style={styles.bold}>{busqueda.totalPaginas}</Text>
            </Text>
          </View>
          {busqueda.items.map((r) => (
            <ReporteCard key={r.id} reporte={r} onVerDetalle={(id) => router.push(`/reporte/${id}`)} />
          ))}
          <Paginador pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} onCambiar={cambiarPagina} />
        </>
      )}
    </ScrollView>
  );
}
