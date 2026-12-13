// Tarjeta con los filtros de búsqueda de la gestión de reportes.
import { Text, View } from "react-native";
import { Categoria } from "../../types";
import { EstadosReporte, Prioridades } from "../../constants/catalogos";
import { Button, Card, CampoFecha, opciones, Select, styles } from "../../components/ui";
import { errorFecha } from "../../components/admin/gestion/comunes";
import { Filtro } from "./filtroGestion";
import { gestionStyles as s } from "./Gestion.styles";

type Props = {
  filtro: Filtro;
  categorias: Categoria[];
  errorFiltro: string | null;
  onCambiar: (cambios: Partial<Filtro>) => void;
  onLimpiar: () => void;
  onBuscar: () => void;
};

export function FiltrosGestion({ filtro, categorias, errorFiltro, onCambiar, onLimpiar, onBuscar }: Props) {
  const porFecha = filtro.ordenarPor === "fecha";
  return (
    <Card>
      <Text style={styles.h2}>Filtros de búsqueda</Text>
      <Select
        label="Categoría"
        items={categorias.map((c) => ({ value: c.id, label: c.nombre }))}
        value={filtro.categoriaId}
        onChange={(v) => onCambiar({ categoriaId: v })}
        vacio="Todas"
      />
      <Select label="Estado" items={opciones(EstadosReporte)} value={filtro.estado} onChange={(v) => onCambiar({ estado: v })} vacio="Todos" />
      <Select label="Prioridad" items={opciones(Prioridades)} value={filtro.prioridad} onChange={(v) => onCambiar({ prioridad: v })} vacio="Todas" />
      <CampoFecha label="Desde" value={filtro.fechaDesde} onChangeText={(t) => onCambiar({ fechaDesde: t })} error={errorFecha(filtro.fechaDesde)} />
      <CampoFecha label="Hasta" value={filtro.fechaHasta} onChangeText={(t) => onCambiar({ fechaHasta: t })} error={errorFecha(filtro.fechaHasta)} />
      <Select
        label="Ordenar por"
        items={[
          { value: "fecha", label: "Fecha" },
          { value: "estado", label: "Estado" },
          { value: "categoria", label: "Categoría" },
        ]}
        value={filtro.ordenarPor}
        onChange={(v) => onCambiar({ ordenarPor: v ?? "fecha" })}
      />
      <Select
        label="Orden"
        items={[
          { value: "desc", label: porFecha ? "Más Nuevos" : "Z a A" },
          { value: "asc", label: porFecha ? "Más Antiguos" : "A a Z" },
        ]}
        value={filtro.descendente ? "desc" : "asc"}
        onChange={(v) => onCambiar({ descendente: v === "desc" })}
      />
      {errorFiltro ? <Text style={styles.error}>{errorFiltro}</Text> : null}
      <View style={[styles.row, s.botones]}>
        <Button title="Limpiar" variant="secondary" onPress={onLimpiar} style={s.boton} />
        <Button title="Buscar" onPress={onBuscar} style={s.boton} />
      </View>
    </Card>
  );
}
