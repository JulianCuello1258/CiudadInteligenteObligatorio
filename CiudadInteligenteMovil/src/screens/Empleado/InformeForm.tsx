// Tarjeta con el formulario del informe de jornada.
import { Text, View } from "react-native";
import { FotoLocal } from "../../services/api";
import { AvanceCreateDto } from "../../types";
import { Button, Card, Field, styles, Tag } from "../../components/ui";
import { AltaFotos } from "../../components/Reutilizables";
import { CabeceraCard } from "../../components/empleado/TareaPartes";
import { ErroresAvance } from "../../components/empleado/validacion";
import { informeStyles } from "./Informe.styles";

type Props = {
  informe: AvanceCreateDto;
  set: (campo: keyof AvanceCreateDto) => (t: string) => void;
  errores: ErroresAvance;
  fotos: FotoLocal[];
  setFotos: (f: FotoLocal[]) => void;
  enviando: boolean;
  onCancelar: () => void;
  onEnviar: () => void;
};

export function InformeForm({ informe, set, errores, fotos, setFotos, enviando, onCancelar, onEnviar }: Props) {
  return (
    <Card style={informeStyles.tarjetaOro}>
      <CabeceraCard titulo="Informe de jornada" derecha={<Tag texto="Informe" tipo="gold" />} />
      <Field label="Trabajo realizado" value={informe.descripcion} onChangeText={set("descripcion")} placeholder="Qué se hizo en la jornada y cómo quedó" multiline error={errores.descripcion} />
      <Field label="Dificultades (si hubo)" value={informe.dificultades} onChangeText={set("dificultades")} placeholder="Ej: El poste estaba en mal estado" multiline error={errores.dificultades} />
      <Field
        label={`¿Cómo las resolvieron o cómo las van a resolver?${informe.dificultades.trim() ? " (obligatorio)" : ""}`}
        value={informe.abordajeDificultades}
        onChangeText={set("abordajeDificultades")}
        placeholder="Ej: Se pidió un poste nuevo, se cambia el jueves"
        multiline
        error={errores.abordajeDificultades}
      />
      <Field label="Recursos utilizados" value={informe.recursosUsados} onChangeText={set("recursosUsados")} placeholder="Vehículos, herramientas y materiales usados" multiline error={errores.recursosUsados} />

      <Text style={styles.label}>Fotos del trabajo</Text>
      <AltaFotos fotos={fotos} onCambio={setFotos} maxFotos={null} />

      <View style={[styles.row, informeStyles.botones]}>
        <Button title="Cancelar" variant="secondary" onPress={onCancelar} style={informeStyles.boton} />
        <Button title={enviando ? "Enviando..." : "Enviar informe"} disabled={enviando} onPress={onEnviar} style={informeStyles.boton} />
      </View>
    </Card>
  );
}
