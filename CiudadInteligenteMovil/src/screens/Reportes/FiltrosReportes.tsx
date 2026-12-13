import { Text, View } from "react-native";
import { Button, Card, CampoFecha, opciones, Select, styles } from "../../components/ui";
import { EstadosPublicos, Prioridades } from "../../constants/catalogos";
import { useReportesCiudad } from "../../hooks/useReportesCiudad";
import { listaStyles } from "./ListaReportes.styles";

export function FiltrosReportes({ r }: { r: ReturnType<typeof useReportesCiudad> }) {
  const { filtro, cambiar } = r;
  const porFecha = filtro.ordenarPor === "fecha";
  return (
    <Card>
      <Text style={styles.h2}>Filtros de búsqueda</Text>
      <Select
        label="Categoría"
        vacio="Todas"
        items={r.categorias.map((c) => ({ value: c.id, label: c.nombre }))}
        value={filtro.categoriaId}
        onChange={(v) => cambiar({ categoriaId: v })}
      />
      <Select label="Estado" vacio="Todos" items={opciones(EstadosPublicos)} value={filtro.estado} onChange={(v) => cambiar({ estado: v })} />
      <Select label="Prioridad" vacio="Todas" items={opciones(Prioridades)} value={filtro.prioridad} onChange={(v) => cambiar({ prioridad: v })} />
      <CampoFecha label="Desde" value={r.desde} onChangeText={r.setDesde} />
      <CampoFecha label="Hasta" value={r.hasta} onChangeText={r.setHasta} />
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
      {r.errorFiltro ? <Text style={styles.error}>{r.errorFiltro}</Text> : null}
      <View style={[styles.row, listaStyles.alFinal]}>
        <Button title="Limpiar" variant="secondary" onPress={r.limpiarFiltros} />
        <Button title="Buscar" onPress={r.buscar} />
      </View>
    </Card>
  );
}
