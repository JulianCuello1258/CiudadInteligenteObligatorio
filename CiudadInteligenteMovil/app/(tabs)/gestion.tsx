// Gestión de Reportes (Pages/Admin/GestionReportes.razor)
// El administrador revisa los reportes, los verifica (prioridad) y asigna quién los arregla.
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { reporteApi } from "../../src/services";
import { Categoria, FiltroReportes, PaginaResultado } from "../../src/types";
import { EstadosReporte, Prioridades } from "../../src/constants/catalogos";
import { RequiereRol } from "../../src/components/Reutilizables";
import { Aviso, Button, Card, Cargando, Encabezado, Field, opciones, Paginador, Select, styles, Vacio, CampoFecha } from "../../src/components/ui";
import { errorFecha, fechaOVacio } from "../../src/components/admin/gestion/comunes";
import { ReporteGestionCard } from "../../src/components/admin/gestion/ReporteGestionCard";

// Los filtros de la pantalla: las fechas se guardan como texto "AAAA-MM-DD" mientras se escriben
type Filtro = Omit<FiltroReportes, "fechaDesde" | "fechaHasta"> & { fechaDesde: string; fechaHasta: string };

const filtroInicial: Filtro = {
  categoriaId: null,
  estado: null,
  prioridad: null,
  fechaDesde: "",
  fechaHasta: "",
  ordenarPor: "fecha",
  descendente: true,
  pagina: 1,
  tamanio: 20,
};

const paginaVacia: PaginaResultado = { items: [], total: 0, pagina: 1, tamanio: 20, totalPaginas: 0 };

export default function GestionReportes() {
  const router = useRouter();
  const [filtro, setFiltro] = useState<Filtro>(filtroInicial);
  const filtroRef = useRef(filtro);
  filtroRef.current = filtro;
  const [busqueda, setBusqueda] = useState<PaginaResultado>(paginaVacia);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorFiltro, setErrorFiltro] = useState<string | null>(null);

  async function cargarReportes(f: Filtro = filtroRef.current) {
    setCargando(true);
    setError(null);
    try {
      setBusqueda(await reporteApi.buscar({ ...f, fechaDesde: fechaOVacio(f.fechaDesde), fechaHasta: fechaOVacio(f.fechaHasta) }));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    reporteApi.categorias().then(setCategorias).catch(() => {});
  }, []);

  // Se recarga al volver a la pestaña (por ejemplo después de verificar o asignar un reporte)
  useFocusEffect(
    useCallback(() => {
      void cargarReportes();
    }, []),
  );

  // Cambia el filtro y, si se pide, vuelve a buscar con el filtro nuevo
  function cambiar(cambios: Partial<Filtro>, buscar = false) {
    const nuevo = { ...filtroRef.current, ...cambios };
    filtroRef.current = nuevo;
    setFiltro(nuevo);
    if (buscar) void cargarReportes(nuevo);
  }

  function filtrarEstado(estado: string | null) {
    cambiar({ estado, pagina: 1 }, true);
  }

  function buscar() {
    setErrorFiltro(null);
    if (errorFecha(filtro.fechaDesde) || errorFecha(filtro.fechaHasta)) {
      setErrorFiltro("Revisa las fechas: usa el formato AAAA-MM-DD.");
      return;
    }
    const desde = fechaOVacio(filtro.fechaDesde);
    const hasta = fechaOVacio(filtro.fechaHasta);
    if (desde && hasta && desde > hasta) {
      setErrorFiltro("La fecha 'Desde' tiene que ser antes que 'Hasta'.");
      return;
    }
    // Al cambiar los filtros se vuelve a la primera página
    cambiar({ pagina: 1 }, true);
  }

  function limpiarFiltros() {
    setErrorFiltro(null);
    cambiar({ ...filtroInicial }, true);
  }

  const porFecha = filtro.ordenarPor === "fecha";

  return (
    <RequiereRol roles={["Administrador"]}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Encabezado
          kicker="Administración"
          titulo="Gestión de Reportes"
          descripcion="Revisa los reportes, decide qué tan urgentes son y asigna quién los arregla."
        />
        <Button title="Ver estadísticas" variant="outline" onPress={() => router.push("/admin/estadisticas")} />

        {/* Atajos por estado. Los reportes nuevos sin verificar son los "Reportado" sin prioridad. */}
        <Select items={opciones(EstadosReporte)} value={filtro.estado} onChange={filtrarEstado} vacio="Todos" />

        <Card>
          <Text style={styles.h2}>Filtros de búsqueda</Text>
          <Select
            label="Categoría"
            items={categorias.map((c) => ({ value: c.id, label: c.nombre }))}
            value={filtro.categoriaId}
            onChange={(v) => cambiar({ categoriaId: v })}
            vacio="Todas"
          />
          <Select label="Estado" items={opciones(EstadosReporte)} value={filtro.estado} onChange={(v) => cambiar({ estado: v })} vacio="Todos" />
          <Select label="Prioridad" items={opciones(Prioridades)} value={filtro.prioridad} onChange={(v) => cambiar({ prioridad: v })} vacio="Todas" />
          <CampoFecha
            label="Desde"
            value={filtro.fechaDesde}
            onChangeText={(t) => cambiar({ fechaDesde: t })}
            error={errorFecha(filtro.fechaDesde)}
          />
          <CampoFecha
            label="Hasta"
            value={filtro.fechaHasta}
            onChangeText={(t) => cambiar({ fechaHasta: t })}
            error={errorFecha(filtro.fechaHasta)}
          />
          <Select
            label="Ordenar por"
            items={[
              { value: "fecha", label: "Fecha" },
              { value: "estado", label: "Estado" },
              { value: "categoria", label: "Categoría" },
            ]}
            value={filtro.ordenarPor}
            onChange={(v) => cambiar({ ordenarPor: v ?? "fecha" })}
          />
          <Select
            label="Orden"
            items={[
              { value: "desc", label: porFecha ? "Más Nuevos" : "Z a A" },
              { value: "asc", label: porFecha ? "Más Antiguos" : "A a Z" },
            ]}
            value={filtro.descendente ? "desc" : "asc"}
            onChange={(v) => cambiar({ descendente: v === "desc" })}
          />
          {errorFiltro ? <Text style={styles.error}>{errorFiltro}</Text> : null}
          <View style={[styles.row, { flexWrap: "nowrap" }]}>
            <Button title="Limpiar" variant="secondary" onPress={limpiarFiltros} style={{ flex: 1 }} />
            <Button title="Buscar" onPress={buscar} style={{ flex: 1 }} />
          </View>
        </Card>

        {cargando ? (
          <Cargando texto="Cargando reportes..." />
        ) : error ? (
          <Aviso texto={error} onReintentar={() => void cargarReportes()} />
        ) : busqueda.items.length === 0 ? (
          <Vacio titulo="Sin resultados" texto="No hay reportes que coincidan con la búsqueda." />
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
              <ReporteGestionCard
                key={r.id}
                reporte={r}
                onGestionar={() => router.push(`/reporte/${r.id}`)}
                onAsignar={() => router.push(`/admin/asignar/${r.id}`)}
              />
            ))}

            <Paginador pagina={busqueda.pagina} totalPaginas={busqueda.totalPaginas} onCambiar={(p) => cambiar({ pagina: p }, true)} />
          </>
        )}
      </ScrollView>
    </RequiereRol>
  );
}
