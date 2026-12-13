// Campos del formulario de recurso (tarjeta de datos con Cancelar y Guardar).
import { Text, View } from "react-native";
import { RecursoDto } from "../../types";
import { EstadosRecurso, TiposRecurso } from "../../constants/catalogos";
import { Button, Card, Field, opciones, Select, styles } from "../../components/ui";
import { ErroresRecurso } from "./recursoEditarLogica";
import { estilos } from "./RecursoEditar.styles";

type Props = {
  recurso: RecursoDto;
  errores: ErroresRecurso;
  cambiar: (campo: keyof RecursoDto) => (v: string | null) => void;
  guardando: boolean;
  onCancelar: () => void;
  onGuardar: () => void;
  onVerReporte: (reporteId: number) => void;
};

export function RecursoEditarCampos({ recurso, errores, cambiar, guardando, onCancelar, onGuardar, onVerReporte }: Props) {
  const reporteId = recurso.reporteId;
  return (
    <Card style={estilos.bordeDorado}>
      <Text style={styles.h2}>Datos del recurso</Text>
      <Field label="Nombre" value={recurso.nombre} onChangeText={cambiar("nombre")} placeholder="Ej: Camioneta Ford Ranger" error={errores.nombre} />
      <Select
        label="Tipo"
        vacio="Seleccione..."
        items={opciones(TiposRecurso)}
        value={recurso.tipo || null}
        onChange={cambiar("tipo")}
        error={errores.tipo}
      />
      <Select label="Estado" items={opciones(EstadosRecurso)} value={recurso.estado} onChange={cambiar("estado")} error={errores.estado} />
      <Field
        label="Descripción (opcional)"
        value={recurso.descripcion}
        onChangeText={cambiar("descripcion")}
        placeholder="Matrícula, número de inventario, observaciones..."
        multiline
        error={errores.descripcion}
      />

      {reporteId != null ? (
        <Text style={styles.small}>
          Se está usando en el{" "}
          <Text style={estilos.enlace} onPress={() => onVerReporte(reporteId)}>
            reporte #{reporteId}
          </Text>
          . Al cerrarse el reporte vuelve a &quot;Disponible&quot;.
        </Text>
      ) : null}
      <Text style={styles.small}>
        Si se rompe o se extravía, pásalo a &quot;En mantenimiento&quot; o &quot;Inactivo&quot;. Los recursos en uso o en mantenimiento no se pueden asignar
        a otro reporte.
      </Text>

      <View style={[styles.row, estilos.filaNoWrap]}>
        <Button title="Cancelar" variant="secondary" style={estilos.mitad} onPress={onCancelar} />
        <Button title={guardando ? "Guardando..." : "Guardar"} disabled={guardando} style={estilos.mitad} onPress={onGuardar} />
      </View>
    </Card>
  );
}
