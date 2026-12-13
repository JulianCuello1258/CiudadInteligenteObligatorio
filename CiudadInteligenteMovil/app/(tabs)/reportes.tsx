// Reportes de la ciudad (Pages/Reportes/ListaReportes.razor)
// Listado público con filtros, orden y paginación. No muestra datos personales
// (el autor solo lo ve el administrador).
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { ReporteCard, RequiereRol } from "../../src/components/Reutilizables";
import { Aviso, Button, Card, Cargando, Field, opciones, Paginador, Select, styles, Vacio, CampoFecha } from "../../src/components/ui";
import { EstadosPublicos, Prioridades } from "../../src/constants/catalogos";
import { reporteApi } from "../../src/services";
import { useSesion } from "../../src/context/SesionContext";
import { Categoria, FiltroReportes, PaginaResultado } from "../../src/types";

const filtroInicial: FiltroReportes = {
  categoriaId: null,
  estado: null,
  prioridad: null,
  fechaDesde: null,
  fechaHasta: null,
  ordenarPor: "fecha",
  descendente: true,
  pagina: 1,
  tamanio: 10,
};

// "AAAA-MM-DD" válido (reemplaza al <input type="date"> de la web)
function fechaValida(texto: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const d = new Date(texto + "T00:00:00");
  return !isNaN(d.getTime()) && d.toISOString().startsWith(texto);
}

export default function Reportes() {
  return (
    <RequiereRol>
      <ListaReportes />
    </RequiereRol>
  );
}

function ListaReportes() {
  const router = useRouter();
  const { tieneRol } = useSesion();
  const [filtro, setFiltro] = useState<FiltroReportes>(filtroInicial);
  const [busqueda, setBusqueda] = useState<PaginaResultado>({ items: [], total: 0, pagina: 1, tamanio: 10, totalPaginas: 0 });
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorFiltro, setErrorFiltro] = useState<string | null>(null);
  // Los textos de las fechas se editan libremente y se validan al buscar
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  // Último filtro con el que se buscó (para recargar al volver a la pestaña)
  const ultimoFiltro = useRef<FiltroReportes>(filtroInicial);

  async function cargarReportes(f: FiltroReportes) {
    ultimoFiltro.current = f;
    setCargando(true);
    setError(null);
    try {
      setBusqueda(await reporteApi.buscar(f));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    (async () => {
      try {
        setCategorias(await reporteApi.categorias());
      } catch {
        // Sin categorías el filtro igual funciona (solo queda "Todas")
      }
    })();
  }, []);

  // Cada vez que se entra a la pestaña se recarga con el último filtro buscado
  useFocusEffect(
    useCallback(() => {
      void cargarReportes(ultimoFiltro.current);
    }, []),
  );

  function cambiar(cambios: Partial<FiltroReportes>) {
    setFiltro((f) => ({ ...f, ...cambios }));
  }

  async function buscar() {
    setErrorFiltro(null);
    const d = desde.trim();
    const h = hasta.trim();
    if (d && !fechaValida(d)) {
      setErrorFiltro("La fecha 'Desde' tiene que tener el formato AAAA-MM-DD.");
      return;
    }
    if (h && !fechaValida(h)) {
      setErrorFiltro("La fecha 'Hasta' tiene que tener el formato AAAA-MM-DD.");
      return;
    }
    if (d && h && d > h) {
      setErrorFiltro("La fecha 'Desde' tiene que ser antes que 'Hasta'.");
      return;
    }
    // Al cambiar los filtros se vuelve a la primera página
    const nuevo = { ...filtro, fechaDesde: d || null, fechaHasta: h || null, pagina: 1 };
    setFiltro(nuevo);
    await cargarReportes(nuevo);
  }

  async function limpiarFiltros() {
    setErrorFiltro(null);
    setDesde("");
    setHasta("");
    setFiltro(filtroInicial);
    await cargarReportes(filtroInicial);
  }

  async function cambiarPagina(pagina: number) {
    const nuevo = { ...ultimoFiltro.current, pagina };
    setFiltro((f) => ({ ...f, pagina }));
    await cargarReportes(nuevo);
  }

  const porFecha = filtro.ordenarPor === "fecha";

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={{ gap: 4 }}>
        <Text style={styles.kicker}>Reportes públicos</Text>
        <Text style={styles.title}>Reportes de la ciudad</Text>
        <Text style={styles.sub}>Lo que reportaron los vecinos. No mostramos datos personales.</Text>
      </View>
      {tieneRol("Ciudadano", "Empleado") ? <Button title="Nuevo Reporte" onPress={() => router.push("/nuevo-reporte")} /> : null}

      <Card>
        <Text style={styles.h2}>Filtros de búsqueda</Text>
        <Select
          label="Categoría"
          vacio="Todas"
          items={categorias.map((c) => ({ value: c.id, label: c.nombre }))}
          value={filtro.categoriaId}
          onChange={(v) => cambiar({ categoriaId: v })}
        />
        <Select label="Estado" vacio="Todos" items={opciones(EstadosPublicos)} value={filtro.estado} onChange={(v) => cambiar({ estado: v })} />
        <Select label="Prioridad" vacio="Todas" items={opciones(Prioridades)} value={filtro.prioridad} onChange={(v) => cambiar({ prioridad: v })} />
        <CampoFecha label="Desde" value={desde} onChangeText={setDesde} />
        <CampoFecha label="Hasta" value={hasta} onChangeText={setHasta} />
        <Select
          label="Ordenar por"
          items={[
            { value: "fecha", label: "Fecha" },
            { value: "estado", label: "Estado" },
            { value: "categoria", label: "Categoría" },
          ]}
          value={filtro.ordenarPor ?? "fecha"}
          onChange={(v) => cambiar({ ordenarPor: v ?? "fecha" })}
        />
        <Select
          label="Orden"
          items={[
            { value: "desc", label: porFecha ? "Más Nuevos" : "Z a A" },
            { value: "asc", label: porFecha ? "Más Antiguos" : "A a Z" },
          ]}
          value={filtro.descendente === false ? "asc" : "desc"}
          onChange={(v) => cambiar({ descendente: v !== "asc" })}
        />
        {errorFiltro ? <Text style={styles.error}>{errorFiltro}</Text> : null}
        <View style={[styles.row, { justifyContent: "flex-end" }]}>
          <Button title="Limpiar" variant="secondary" onPress={limpiarFiltros} />
          <Button title="Buscar" onPress={buscar} />
        </View>
      </Card>

      {cargando ? (
        <Cargando texto="Cargando reportes..." />
      ) : error ? (
        <Aviso texto={error} onReintentar={() => void cargarReportes(ultimoFiltro.current)} />
      ) : busqueda.items.length === 0 ? (
        <Vacio titulo="No hay reportes que coincidan con la búsqueda." />
      ) : (
        <>
          <View style={[styles.row, { justifyContent: "space-between" }]}>
            <Text style={styles.text}>
              Total: <Text style={styles.bold}>{busqueda.total}</Text> reportes
            </Text>
            <Text style={styles.text}>
              Página <Text style={styles.bold}>{busqueda.pagina}</Text> de <Text style={styles.bold}>{busqueda.totalPaginas}</Text>
            </Text>
          </View>
          {busqueda.items.map((r) => (
            <ReporteCard key={r.id} reporte={r} onVerDetalle={(id) => router.push(`/reporte/${id}`)} mostrarAutor={tieneRol("Administrador")} />
          ))}
          <Paginador pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} onCambiar={cambiarPagina} />
        </>
      )}
    </ScrollView>
  );
}
