// Campos del formulario de obra (tarjeta de datos con Cancelar y Guardar).
import { Text, View } from "react-native";
import { ObraDto } from "../../types";
import { EstadosObra } from "../../constants/catalogos";
import { Button, Card, CampoFecha, Field, opciones, Select, styles } from "../../components/ui";
import { ErroresObra } from "./obraEditarLogica";
import { estilos } from "./ObraEditar.styles";

type Props = {
  obra: ObraDto;
  errores: ErroresObra;
  cambiar: (campo: keyof ObraDto) => (v: string | null) => void;
  guardando: boolean;
  onCancelar: () => void;
  onGuardar: () => void;
};

export function ObraEditarCampos({ obra, errores, cambiar, guardando, onCancelar, onGuardar }: Props) {
  return (
    <Card style={estilos.bordeDorado}>
      <Text style={styles.h2}>Datos de la obra</Text>
      <Field
        label="Nombre"
        value={obra.nombre}
        onChangeText={cambiar("nombre")}
        placeholder="Ej: Repavimentación Av. General Flores"
        error={errores.nombre}
      />
      <Select label="Estado" items={opciones(EstadosObra)} value={obra.estado} onChange={cambiar("estado")} error={errores.estado} />
      <Field
        label="Ubicación"
        value={obra.ubicacion}
        onChangeText={cambiar("ubicacion")}
        placeholder="Ej: Av. General Flores entre 18 de Julio y Rivera"
        error={errores.ubicacion}
      />
      <CampoFecha label="Fecha de inicio" value={obra.fechaInicio} onChangeText={cambiar("fechaInicio")} error={errores.fechaInicio} opcional={false} />
      <CampoFecha label="Fin estimado" value={obra.finEstimado} onChangeText={cambiar("finEstimado")} error={errores.finEstimado} opcional={false} />
      <Field
        label="Responsable"
        value={obra.responsable}
        onChangeText={cambiar("responsable")}
        placeholder="Departamento o persona"
        error={errores.responsable}
      />
      <View style={[styles.row, estilos.filaNoWrap]}>
        <Button title="Cancelar" variant="secondary" style={estilos.mitad} onPress={onCancelar} />
        <Button title={guardando ? "Guardando..." : "Guardar"} disabled={guardando} style={estilos.mitad} onPress={onGuardar} />
      </View>
    </Card>
  );
}
