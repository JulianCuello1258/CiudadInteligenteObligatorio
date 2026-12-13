// Tarjeta "Registrar avance" de una tarea.
import { Text } from "react-native";
import { FotoLocal } from "../../services/api";
import { AvanceCreateDto } from "../../types";
import { Button, Card, Field, styles } from "../../components/ui";
import { AltaFotos } from "../../components/Reutilizables";
import { CabeceraCard } from "../../components/empleado/TareaPartes";
import { ErroresAvance } from "../../components/empleado/validacion";

type Props = {
  avance: AvanceCreateDto;
  setAvance: (a: AvanceCreateDto) => void;
  errores: ErroresAvance;
  fotos: FotoLocal[];
  setFotos: (f: FotoLocal[]) => void;
  trabajando: boolean;
  onGuardar: () => void;
};

export function AvanceForm({ avance, setAvance, errores, fotos, setFotos, trabajando, onGuardar }: Props) {
  return (
    <Card>
      <CabeceraCard titulo="Registrar avance" />
      <Field
        label="¿Qué se hizo?"
        value={avance.descripcion}
        onChangeText={(t) => setAvance({ ...avance, descripcion: t })}
        placeholder="Ej: Se retiró el foco quemado, falta conseguir el repuesto"
        multiline
        error={errores.descripcion}
      />
      <Text style={styles.label}>Fotos (opcional)</Text>
      <AltaFotos fotos={fotos} onCambio={setFotos} maxFotos={null} />
      <Button title={trabajando ? "Guardando..." : "Guardar avance"} disabled={trabajando} onPress={onGuardar} />
    </Card>
  );
}
