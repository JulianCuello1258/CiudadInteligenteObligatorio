// Sugerencia de la IA con las opciones Aceptar o completar a mano
// (Arquitectura de IA en Apps Móviles, lámina 13: estado "Éxito").
import { Text, View } from "react-native";
import { Categoria, SugerenciaReporteDto } from "../../types";
import { Button, styles } from "../ui";
import { local } from "./SugerenciaIA.styles";

type Props = {
  sugerencia: SugerenciaReporteDto;
  categorias: Categoria[];
  onAceptar: () => void;
  onDescartar: () => void;
};

export function SugerenciaIA({ sugerencia, categorias, onAceptar, onDescartar }: Props) {
  const categoria = categorias.find((c) => c.id === sugerencia.categoriaId);
  const tipo = categoria?.tipos.find((t) => t.id === sugerencia.tipoProblemaId);

  return (
    <View style={local.caja}>
      <Text style={styles.bold}>La IA sugiere:</Text>
      {categoria ? <Text style={styles.text}>Categoría: {categoria.nombre}</Text> : null}
      {tipo ? <Text style={styles.text}>Tipo de problema: {tipo.nombre}</Text> : null}
      {sugerencia.descripcion?.trim() ? <Text style={styles.text}>Descripción: {sugerencia.descripcion}</Text> : null}
      <View style={styles.row}>
        <Button title="Aceptar" onPress={onAceptar} />
        <Button title="Completar a mano" variant="outline" onPress={onDescartar} />
      </View>
    </View>
  );
}
